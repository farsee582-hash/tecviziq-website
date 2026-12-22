import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import type { SavedContent } from "./content-schema";
import type { Media, WorksData } from "./work-types";

/**
 * Where uploaded works and edited page content live.
 *   Live site: Vercel Blob (when BLOB_READ_WRITE_TOKEN is set).
 *   This computer: .data/ for the text and public/uploads/ for the files.
 *
 * Every save writes a NEW index file and keeps the last few, so a reader never
 * gets a half-written or CDN-cached copy, and an older version can be restored.
 */
export const usesBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const storageReady = () => usesBlob() || !process.env.VERCEL;

const KEEP = 10;
const LOCAL_DATA = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
export const LOCAL_UPLOADS = path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");

/** Each document is a set of versioned files. The prefixes must not overlap. */
type Doc = "works" | "content";
const localPrefix: Record<Doc, string> = { works: "index-", content: "content-" };
const blobPrefix: Record<Doc, string> = { works: "works-data/index-", content: "site-content/v-" };

async function blobVersions(doc: Doc) {
  const all: { url: string; pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: blobPrefix[doc], cursor });
    all.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return all.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

async function localVersions(doc: Doc) {
  const names = await readdir(LOCAL_DATA).catch(() => [] as string[]);
  return names.filter((n) => n.startsWith(localPrefix[doc])).sort().reverse();
}

async function readDoc<T>(doc: Doc, empty: T): Promise<T> {
  if (usesBlob()) {
    const [latest] = await blobVersions(doc);
    if (!latest) return empty;
    const res = await fetch(latest.url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Could not read ${doc} (${res.status})`);
    return res.json();
  }
  const [latest] = await localVersions(doc);
  return latest ? JSON.parse(await readFile(path.join(/* turbopackIgnore: true */ LOCAL_DATA, latest), "utf8")) : empty;
}

async function writeDoc(doc: Doc, data: unknown) {
  const body = JSON.stringify(data, null, 2);
  const name = `${Date.now()}-${randomBytes(12).toString("hex")}.json`;
  if (usesBlob()) {
    await put(`${blobPrefix[doc]}${name}`, body, { access: "public", contentType: "application/json" });
    const old = (await blobVersions(doc)).slice(KEEP).map((b) => b.url);
    if (old.length) await del(old);
    return;
  }
  await mkdir(LOCAL_DATA, { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ LOCAL_DATA, `${localPrefix[doc]}${name}`), body);
  for (const n of (await localVersions(doc)).slice(KEEP)) await rm(path.join(/* turbopackIgnore: true */ LOCAL_DATA, n), { force: true });
}

export const readWorks = () => readDoc<WorksData>("works", { works: [], showConcepts: true });
export const writeWorks = (data: WorksData) => writeDoc("works", data);
/** Saved page content, by section. Missing sections use the defaults in content-schema.ts. */
export const readContent = () => readDoc<SavedContent>("content", {});
export const writeContent = (data: SavedContent) => writeDoc("content", data);

/** Accepts only a file uploaded through the admin page; anything else becomes null. */
export function cleanMedia(v: unknown): Media | null {
  const m = v as Media | null;
  if (!m || typeof m.url !== "string" || !isOwnMedia(m.url)) return null;
  const size = (n: unknown) => (typeof n === "number" && n > 0 && n < 20_000 ? Math.round(n) : undefined);
  return { url: m.url, type: m.type === "video" ? "video" : "image", width: size(m.width), height: size(m.height) };
}

/** True only for files that were uploaded through the admin page. */
export function isOwnMedia(url: string) {
  if (/^\/uploads\/[a-z0-9-]+\.[a-z0-9]+$/.test(url)) return !usesBlob();
  try {
    const u = new URL(url);
    return usesBlob() && u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname.startsWith("/works/");
  } catch {
    return false;
  }
}

export async function deleteMedia(urls: string[]) {
  const own = urls.filter(isOwnMedia);
  if (!own.length) return;
  if (usesBlob()) await del(own);
  else await Promise.all(own.map((u) => rm(path.join(/* turbopackIgnore: true */ LOCAL_UPLOADS, path.basename(u)), { force: true })));
}
