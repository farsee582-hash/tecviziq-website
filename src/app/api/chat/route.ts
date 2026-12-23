import { randomUUID } from "node:crypto";
import { after } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { readChat, writeChat } from "@/lib/chat-store";
import { MAX_MESSAGE, MAX_VISITOR_MESSAGES, type Chat, type ChatEvent, type ChatMessage } from "@/lib/chat-types";
import { getContent } from "@/lib/content";
import { privateStorageReady } from "@/lib/private-store";
import { getProjects } from "@/lib/projects";
import { basicReply } from "@/lib/vision-basic";
import { parseReply, visionPrompt, withMarks } from "@/lib/vision-prompt";

export const maxDuration = 60;

// Stops one visitor running up the AI bill. In memory, so it is per server instance.
const recent = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
const LIMIT = 25;

const fail = (error: string, status: number) => Response.json({ type: "error", error } satisfies ChatEvent, { status });

/**
 * Paid AI is OFF unless VISION_PAID_AI is exactly "yes". The owner must never be charged without choosing it,
 * so a key, a card or credit on the account is not enough to start using it.
 *
 * How Vision reaches Claude once it is on, in this order:
 *   ANTHROPIC_API_KEY   straight to Anthropic, billed to that account
 *   Vercel AI Gateway   billed to the Vercel team; Vercel signs each request itself, so there is no key to keep
 * VISION_MODEL picks another model, for example claude-haiku-5-5 (cheapest).
 */
function connect(request: Request) {
  if (process.env.VISION_PAID_AI !== "yes") return null;
  const model = process.env.VISION_MODEL || "claude-opus-5-6";
  const options = { maxRetries: 1, timeout: 45_000 };
  if (process.env.ANTHROPIC_API_KEY) return { client: new Anthropic(options), model, direct: true };
  const token = process.env.AI_GATEWAY_API_KEY || request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return null;
  return {
    client: new Anthropic({ ...options, apiKey: null, authToken: token, baseURL: "https://ai-gateway.vercel.sh" }),
    model: `anthropic/${model.replace(/-(\d+)-(\d+)$/, "-$1.$2")}`, // the gateway writes 5-6 as 5.6
    direct: false,
  };
}

const headers = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" };

/**
 * The free answer needs no history, so it is sent at once and the chat is saved while the visitor reads.
 * The stream stays open until the save is done, so their next message always finds this one.
 */
function freeAnswer(id: string | null, message: string, page: string, at: string, reply: Omit<ChatMessage, "role" | "at">) {
  const save = async (): Promise<{ id: string } | { full: true }> => {
    const chat = (id ? await readChat(id) : null) ?? { id: `${Date.parse(at)}-${randomUUID()}`, createdAt: at, updatedAt: at, page, messages: [] };
    if (chat.messages.filter((m) => m.role === "visitor").length >= MAX_VISITOR_MESSAGES) return { full: true };
    chat.updatedAt = new Date().toISOString();
    chat.messages.push({ role: "visitor", text: message, at }, { role: "vision", at: chat.updatedAt, ...reply, basic: true });
    await writeChat(chat);
    return { id: chat.id };
  };
  const saving = save().catch((e) => {
    console.error("Could not save chat", e);
    return null;
  });
  after(() => saving); // finishes even if the visitor closes the page

  const line = (e: ChatEvent) => new TextEncoder().encode(JSON.stringify(e) + "\n");
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(line({ type: "text", text: reply.text }));
        const saved = await saving;
        if (saved && "full" in saved) controller.enqueue(line({ type: "error", error: "This chat is full. Start a new one, or use WhatsApp to talk to the team." }));
        else {
          if (saved) controller.enqueue(line({ type: "start", id: saved.id }));
          controller.enqueue(line({ type: "done", suggestions: reply.suggestions ?? [], contact: reply.contact ?? false }));
        }
        controller.close();
      } catch {} // the visitor closed the page
    },
  });
  return new Response(stream, { headers });
}

/** Public: one visitor message in, Vision's answer streamed back as one JSON event per line. */
export async function POST(request: Request) {
  // Only our own pages may use this address.
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return fail("Not allowed.", 403);

  const body = (await request.json().catch(() => null)) as { id?: unknown; message?: unknown; page?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) return fail("Write a message first.", 400);
  if (message.length > MAX_MESSAGE) return fail(`Please keep it under ${MAX_MESSAGE} characters.`, 400);

  const [content, projects] = await Promise.all([getContent(), getProjects()]);
  if (!content.vision.on || !privateStorageReady()) return fail("Vision is not available right now. Please use WhatsApp instead.", 503);

  const now = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return fail("That is a lot of messages in a short time. Please try again in a few minutes, or use WhatsApp.", 429);
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...times, now]);

  // The history always comes from our storage, never from the browser.
  const at = new Date(now).toISOString();
  const page = typeof body?.page === "string" && /^\/[\w\-/]{0,150}$/.test(body.page) ? body.page : "/";
  const ai = connect(request);
  if (!ai) return freeAnswer(typeof body?.id === "string" ? body.id : null, message, page, at, basicReply(message, content, projects));

  let chat: Chat | null;
  try {
    chat = typeof body?.id === "string" ? await readChat(body.id) : null;
    if (chat && chat.messages.filter((m) => m.role === "visitor").length >= MAX_VISITOR_MESSAGES) {
      return fail("This chat is full. Start a new one, or use WhatsApp to talk to the team.", 429);
    }
    chat ??= { id: `${now}-${randomUUID()}`, createdAt: at, updatedAt: at, page, messages: [] };
    chat.messages.push({ role: "visitor", text: message, at });
    chat.updatedAt = at;
    await writeChat(chat); // saved before answering, so a question is never lost
  } catch (e) {
    console.error("Could not save chat", e);
    return fail("Something went wrong. Please try again, or use WhatsApp.", 500);
  }
  const open = chat;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      let gone = false; // the visitor closed the page; the answer is still finished and saved
      const send = (e: ChatEvent) => {
        if (gone) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          gone = true;
        }
      };
      send({ type: "start", id: open.id });

      let reply: Omit<ChatMessage, "role" | "at"> | null = null;
      let full = "";
      try {
        const answer = ai.client.beta.messages.stream({
          model: ai.model,
          max_tokens: 4000, // room for thinking plus a short answer; also caps the cost of one message
          output_config: { effort: "low" },
          system: [{ type: "text", text: visionPrompt(content, projects), cache_control: { type: "ephemeral" } }],
          messages: open.messages.map((m) => (m.role === "visitor" ? { role: "user" as const, content: m.text } : { role: "assistant" as const, content: withMarks(m) })),
          // If a safety check declines a message, another Claude model gets a try.
          ...(ai.direct && !ai.model.includes("haiku") ? { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const } : {}),
        });
        let sent = 0;
        for await (const event of answer) {
          if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
          full += event.delta.text;
          // Hold back the hidden lines, including a "[" that may be the start of one.
          const mark = full.indexOf("[[");
          const end = mark >= 0 ? mark : full.endsWith("[") ? full.length - 1 : full.length;
          if (end > sent) send({ type: "text", text: full.slice(sent, end) });
          sent = Math.max(sent, end);
        }
        const { stop_reason } = await answer.finalMessage();
        const parsed = parseReply(full);
        if (parsed.text) reply = parsed;
        else if (stop_reason === "refusal") {
          reply = { text: "I cannot help with that one. Is there something about your brand, website or marketing I can help with?", suggestions: ["What services do you offer?", "Show me your work"], contact: false };
          send({ type: "text", text: reply.text });
        }
      } catch (e) {
        if (e instanceof Anthropic.APIError) console.error(`Vision: AI error ${e.status ?? "connection"}:`, e.message.slice(0, 300));
        else console.error("Vision: AI error", e);
        const parsed = parseReply(full);
        if (parsed.text) reply = parsed; // keep what was already on the visitor's screen
      }
      if (!reply) {
        reply = { ...basicReply(message, content, projects), basic: true };
        send({ type: "text", text: reply.text });
      }

      open.messages.push({ role: "vision", at: new Date().toISOString(), ...reply });
      open.updatedAt = open.messages.at(-1)!.at;
      await writeChat(open).catch((e) => console.error("Could not save chat", e));
      send({ type: "done", suggestions: reply.suggestions ?? [], contact: reply.contact ?? false });
      if (!gone) controller.close();
    },
  });
  return new Response(stream, { headers });
}
