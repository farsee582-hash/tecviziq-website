import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import type { WorksData } from "./work-types";

/**
 * Where uploaded works live.
 *   Live site: Vercel Blob (when BLOB_READ_WRITE_TOKEN is set).
 *   This computer: .data/ for the text and public/uploads/ for the files.
 *
 * Every save writes a NEW index file and keeps the last few, so a reader never
 * gets a half-written or CDN-cached copy, and an older version can be restored.
 */
export const usesBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const storageReady = () => usesBlob() || !process.env.VERCEL;

const PREFIX = "works-data/index-";
const KEEP = 10;
const LOCAL_DATA = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
export const LOCAL_UPLOADS = path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
const EMPTY: WorksData = { works: [], showConcepts: true };

async function blobVersions() {
  const all: { url: string; pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor });
    all.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return all.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

async function localVersions() {
  const names = await readdir(LOCAL_DATA).catch(() => [] as string[]);
  return names.filter((n) => n.startsWith("index-")).sort().reverse();
}

export async function readWorks(): Promise<WorksData> {
  if (usesBlob()) {
    const [latest] = await blobVersions();
    if (!latest) return EMPTY;
    const res = await fetch(latest.url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Could not read works (${res.status})`);
    return res.json();
  }
  const [latest] = await localVersions();
  return latest ? JSON.parse(await readFile(path.join(/* turbopackIgnore: true */ LOCAL_DATA, latest), "utf8")) : EMPTY;
}

export async function writeWorks(data: WorksData) {
  const body = JSON.stringify(data, null, 2);
  const name = `${Date.now()}-${randomBytes(12).toString("hex")}.json`;
  if (usesBlob()) {
    await put(`${PREFIX}${name}`, body, { access: "public", contentType: "application/json" });
    const old = (await blobVersions()).slice(KEEP).map((b) => b.url);
    if (old.length) await del(old);
    return;
  }
  await mkdir(LOCAL_DATA, { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ LOCAL_DATA, `index-${name}`), body);
  for (const n of (await localVersions()).slice(KEEP)) await rm(path.join(/* turbopackIgnore: true */ LOCAL_DATA, n), { force: true });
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
