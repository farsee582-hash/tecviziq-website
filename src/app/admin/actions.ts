"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { deleteChat as removeChat, markChatSeen } from "@/lib/chat-store";
import { cleanSection, sections, type SavedContent } from "@/lib/content-schema";
import { CONTENT_TAG } from "@/lib/content";
import { deleteEnquiry as removeEnquiry, updateEnquiry } from "@/lib/enquiry-store";
import { STATUSES, type EnquiryStatus } from "@/lib/enquiry-types";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/admin-auth";
import { WORKS_TAG } from "@/lib/projects";
import { biProject, projects as concepts, services } from "@/lib/site";
import type { Media, Work, WorkInput, WorksData } from "@/lib/work-types";
import { cleanMedia, deleteMedia, readContent, readWorks, storageReady, writeContent, writeWorks } from "@/lib/works-store";

type Result = { ok: true; id?: string } | { ok: false; error: string };

const SIGNED_OUT: Result = { ok: false, error: "You were signed out. Reload the page and sign in again." };

/* ───────── Sign in ───────── */

// Slows down password guessing. Kept in memory, so it is per server instance.
const attempts = new Map<string, { count: number; until: number }>();

export async function signIn(_: string, form: FormData): Promise<string> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const seen = attempts.get(ip);
  if (seen && seen.until > now && seen.count >= 5) return "Too many tries. Wait 15 minutes, then try again.";

  if (!checkPassword(String(form.get("password") ?? ""))) {
    attempts.set(ip, { count: seen && seen.until > now ? seen.count + 1 : 1, until: now + 15 * 60_000 });
    await new Promise((r) => setTimeout(r, 600));
    return "That password is not correct.";
  }
  attempts.delete(ip);
  await startSession();
  return "";
}

export async function signOut() {
  await endSession();
}

/* ───────── Works ───────── */

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const filesOf = (w: Work) => [w.cover, w.before, w.after, ...w.media].flatMap((m) => (m ? [m.url] : []));

function makeSlug(title: string, works: Work[]) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "project";
  const taken = new Set([...works, biProject, ...concepts].map((w) => w.slug));
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

async function save(data: WorksData): Promise<Result | null> {
  if (!storageReady()) return { ok: false, error: "Storage is not connected yet. Connect Vercel Blob to this project first." };
  await writeWorks(data);
  updateTag(WORKS_TAG);
  return null;
}

export async function saveWork(input: WorkInput): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const title = text(input?.title, 140);
  if (!title) return { ok: false, error: "Add a project title." };

  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const fields = {
    title,
    client: text(input.client, 100),
    category: text(input.category, 60),
    services: services.map((s) => s.title).filter((t) => list(input.services).includes(t)),
    year: text(input.year, 9),
    summary: text(input.summary, 400),
    challenge: text(input.challenge, 3000),
    approach: text(input.approach, 3000),
    focus: list(input.focus).map((f) => text(f, 80)).filter(Boolean).slice(0, 6),
    cover: cleanMedia(input.cover),
    media: list(input.media).map(cleanMedia).filter((m): m is Media => m !== null).slice(0, 40),
    before: cleanMedia(input.before),
    after: cleanMedia(input.after),
    published: input.published === true,
  };
  if (fields.published && !fields.cover) return { ok: false, error: "Add a cover before publishing." };
  if (fields.published && !fields.services.length) return { ok: false, error: "Choose at least one service before publishing." };

  const data = await readWorks();
  const now = new Date().toISOString();
  const old = data.works.find((w) => w.id === input.id);
  if (input.id && !old) return { ok: false, error: "This project was deleted in another window." };

  const work: Work = old
    ? { ...old, ...fields, updatedAt: now }
    : { ...fields, id: randomUUID(), slug: makeSlug(title, data.works), createdAt: now, updatedAt: now };
  const works = old ? data.works.map((w) => (w.id === old.id ? work : w)) : [work, ...data.works];

  const failed = await save({ ...data, works });
  if (failed) return failed;
  if (old) {
    const kept = new Set(filesOf(work));
    await deleteMedia(filesOf(old).filter((u) => !kept.has(u)));
  }
  return { ok: true, id: work.id };
}

export async function deleteWork(id: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const data = await readWorks();
  const work = data.works.find((w) => w.id === id);
  if (!work) return { ok: true };
  const failed = await save({ ...data, works: data.works.filter((w) => w.id !== id) });
  if (failed) return failed;
  await deleteMedia(filesOf(work));
  return { ok: true };
}

export async function moveWork(id: string, step: 1 | -1): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const data = await readWorks();
  const from = data.works.findIndex((w) => w.id === id);
  const to = from + (step === 1 ? 1 : -1);
  if (from < 0 || to < 0 || to >= data.works.length) return { ok: true };
  const works = [...data.works];
  [works[from], works[to]] = [works[to], works[from]];
  return (await save({ ...data, works })) ?? { ok: true };
}

export async function setShowConcepts(show: boolean): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  return (await save({ ...(await readWorks()), showConcepts: show === true })) ?? { ok: true };
}

/* ───────── Page content ───────── */

const mediaUrls = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.flatMap(mediaUrls);
  if (!v || typeof v !== "object") return [];
  const url = (v as { url?: unknown }).url;
  return typeof url === "string" && "type" in v ? [url] : Object.values(v).flatMap(mediaUrls);
};

export async function saveSection(id: string, value: unknown): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const section = sections.find((s) => s.id === id);
  if (!section) return { ok: false, error: "Unknown section." };
  const cleaned = cleanSection(section, value, cleanMedia);
  if ("error" in cleaned) return { ok: false, error: cleaned.error };
  if (!storageReady()) return { ok: false, error: "Storage is not connected yet. Connect Vercel Blob to this project first." };

  const saved = await readContent();
  await writeContent({ ...saved, [id]: cleaned.value });
  updateTag(CONTENT_TAG);
  const kept = new Set(mediaUrls(cleaned.value));
  await deleteMedia(mediaUrls(saved[id]).filter((u) => !kept.has(u)));
  return { ok: true };
}

/** Everything except enquiries and chats, which have their own downloads. */
export async function getBackup(): Promise<{ savedAt: string; works: WorksData; content: SavedContent } | null> {
  if (!(await isAdmin())) return null;
  const [works, content] = await Promise.all([readWorks(), readContent()]);
  return { savedAt: new Date().toISOString(), works, content };
}

/* ───────── Chats with Vision ───────── */

/** Marks a chat as read up to the message shown on screen. */
export async function openChat(id: string, at: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  await markChatSeen(id, text(at, 30));
  refresh();
  return { ok: true };
}

export async function deleteChat(id: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  await removeChat(id);
  refresh();
  return { ok: true };
}

/* ───────── Enquiries ───────── */

export async function saveEnquiry(id: string, status: EnquiryStatus, note: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  if (!STATUSES.includes(status)) return { ok: false, error: "Choose a status." };
  const found = await updateEnquiry(String(id), { status, note: text(note, 3000) });
  refresh();
  return found ? { ok: true } : { ok: false, error: "This enquiry was deleted in another window." };
}

export async function deleteEnquiry(id: string): Promise<Result> {
  if (!(await isAdmin())) return SIGNED_OUT;
  await removeEnquiry(String(id));
  refresh();
  return { ok: true };
}
