"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChatText } from "@/components/vision/ChatText";
import type { AdminChat } from "@/lib/chat-types";
import type { Enquiry } from "@/lib/enquiry-types";
import { deleteChat, openChat } from "./actions";
import { download, when } from "./EnquiriesPanel";
import { inputClass, quietClass } from "./ui";

const asked = (c: AdminChat) => c.messages.filter((m) => m.role === "visitor");
export const chatTitle = (c: AdminChat, lead?: Enquiry) => lead?.name || asked(c)[0]?.text || "Empty chat";

const toText = (c: AdminChat, lead?: Enquiry) =>
  [
    `Chat with Vision, ${when(c.createdAt)} (UAE time), started on ${c.page}`,
    lead ? `Visitor: ${[lead.name, lead.email, lead.phone].filter(Boolean).join(", ")}` : "",
    ...c.messages.map((m) => `\r\n${m.role === "visitor" ? "Visitor" : "Vision"} (${when(m.at)}):\r\n${m.text.replace(/\n/g, "\r\n")}`),
  ].filter(Boolean).join("\r\n");

type Props = { chats: AdminChat[]; enquiries: Enquiry[]; ready: boolean; visionOn: boolean; openId: string | null; setOpenId: (id: string | null) => void; go: (tab: string) => void; openEnquiry: (id: string) => void };

export function ChatsPanel({ chats, enquiries, ready, visionOn, openId, setOpenId, go, openEnquiry }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread" | "details">("all");
  const [query, setQuery] = useState("");
  const [refreshing, start] = useTransition();
  const leadOf = (c: AdminChat) => enquiries.find((e) => e.chatId === c.id);
  const show = (id: string | null) => { setOpenId(id); window.scrollTo(0, 0); };

  const open = chats.find((c) => c.id === openId);
  if (open) return <Transcript key={open.id} chat={open} lead={leadOf(open)} onClose={() => show(null)} openEnquiry={openEnquiry} />;

  const filters = [
    { id: "all" as const, name: "All", list: chats },
    { id: "unread" as const, name: "Unread", list: chats.filter((c) => c.unread) },
    { id: "details" as const, name: "Left details", list: chats.filter(leadOf) },
  ];
  const q = query.trim().toLowerCase();
  const shown = filters.find((f) => f.id === filter)!.list.filter((c) => !q || [chatTitle(c, leadOf(c)), ...c.messages.map((m) => m.text)].join(" ").toLowerCase().includes(q));
  // Newest answer first: if it came from the website text, the AI is not connected or has run out of credit.
  const simple = chats[0]?.messages.findLast((m) => m.role === "vision")?.basic;

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-medium text-fg">Chats</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={quietClass} disabled={refreshing} onClick={() => start(() => router.refresh())}>{refreshing ? "Checking…" : "Check for new"}</button>
          <button type="button" className={quietClass} onClick={() => go("vision")}>Vision settings</button>
        </div>
      </div>
      {openId && <p role="status" className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm text-fg">That chat was deleted.</p>}
      {!ready && <p role="alert" className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm text-fg">Private storage is not connected yet, so Vision cannot answer or save chats.</p>}
      {!visionOn && <p role="status" className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm text-fg">Vision is switched off, so visitors do not see it. Turn it on in Vision settings.</p>}
      {simple && <p role="alert" className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm text-fg">Vision could not reach the AI for its latest answer and used the website text instead. If this continues, check the AI credit in your Vercel account under AI Gateway.</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter chats">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={`min-h-11 rounded-full border px-4 text-sm ${filter === f.id ? "border-fg bg-fg text-bg" : "border-fg/25 bg-bg text-fg hover:border-fg"}`}>{f.name} {f.list.length}</button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-medium text-fg">
        Search
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or any words in the chat" className={inputClass} />
      </label>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-fg/25 bg-bg px-6 py-14 text-center">
          <p className="text-lg text-fg">{chats.length ? "Nothing matches" : "No chats yet"}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{chats.length ? "Try another filter or search." : "When a visitor talks to Vision, the conversation will appear here."}</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {shown.map((c) => {
            const lead = leadOf(c);
            const count = asked(c).length;
            return (
              <li key={c.id}>
                <button type="button" onClick={() => show(c.id)} className="flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 p-4 text-left hover:bg-surface sm:px-5">
                  <span className="min-w-0 flex-1 basis-52">
                    <span dir="auto" className={`block truncate text-fg ${c.unread ? "font-semibold" : "font-medium"}`}>{chatTitle(c, lead)}</span>
                    <span dir="auto" className="mt-0.5 block truncate text-sm text-muted">{lead ? asked(c)[0]?.text : asked(c).at(-1)?.text}</span>
                  </span>
                  {lead && <span className="text-sm text-burgundy">Left details</span>}
                  <span className="text-sm text-muted">{count} {count === 1 ? "question" : "questions"}</span>
                  {c.unread && <span className="text-sm font-semibold text-burgundy">Unread</span>}
                  <span className="text-sm text-muted">{when(c.updatedAt)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {chats.length >= 200 && <p className="mt-3 text-sm text-muted">Showing the latest 200 chats.</p>}
    </div>
  );
}

function Transcript({ chat: c, lead, onClose, openEnquiry }: { chat: AdminChat; lead?: Enquiry; onClose: () => void; openEnquiry: (id: string) => void }) {
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => {
    if (c.unread) openChat(c.id, c.updatedAt).catch(() => {}); // it simply stays unread
  }, [c.id, c.unread, c.updatedAt]);

  return (
    <div className="max-w-3xl">
      <button type="button" onClick={onClose} className="min-h-11 text-sm font-medium text-burgundy hover:underline">← Chats</button>
      <h1 dir="auto" className="mt-2 line-clamp-2 break-words font-display text-2xl font-medium text-fg">{chatTitle(c, lead)}</h1>
      <p className="mt-2 text-sm text-muted">Started {when(c.createdAt)} on {c.page === "/" ? "the home page" : c.page}</p>

      {lead && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-bg p-4 sm:px-5">
          <p className="min-w-0 break-words text-sm text-fg">{[lead.email, lead.phone].filter(Boolean).join(" · ")}</p>
          <button type="button" className={quietClass} onClick={() => openEnquiry(lead.id)}>Open enquiry</button>
        </div>
      )}

      <ol className="mt-6 space-y-4 rounded-2xl border border-line bg-bg p-4 text-[15px] leading-relaxed text-cream sm:p-7">
        {c.messages.map((m, i) => (
          <li key={i} className={`max-w-[88%] ${m.role === "visitor" ? "ml-auto" : ""}`}>
            <p className={`mb-1 text-xs text-muted ${m.role === "visitor" ? "text-right" : ""}`}>{m.role === "visitor" ? "Visitor" : "Vision"}, {when(m.at)}{m.basic ? ", from website text" : ""}</p>
            <div className={`rounded-2xl px-4 py-2.5 ${m.role === "visitor" ? "bg-burgundy text-white" : "bg-surface"}`}>
              {m.role === "visitor" ? <p dir="auto" className="whitespace-pre-line break-words">{m.text}</p> : <ChatText text={m.text} />}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className={quietClass} onClick={() => download(`vision-chat-${c.createdAt.slice(0, 10)}.txt`, "\uFEFF" + toText(c, lead), "text/plain")}>Download</button>
        <button
          type="button"
          className={`${quietClass} text-red-700!`}
          disabled={pending}
          onClick={() => confirm("Delete this chat? This cannot be undone.") && start(async () => {
            try {
              const r = await deleteChat(c.id);
              if (r.ok) onClose();
              else setMessage(r.error);
            } catch {
              setMessage("Could not reach the server. Try again.");
            }
          })}
        >
          Delete
        </button>
        <p role="status" className="text-sm text-burgundy">{message}</p>
      </div>
    </div>
  );
}
