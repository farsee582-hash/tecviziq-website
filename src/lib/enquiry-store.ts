import "server-only";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";
import type { Enquiry } from "./enquiry-types";

/**
 * Customer enquiries. They hold personal details, so they never go in the public
 * store used for photos. Each one is its own file.
 *   Live site: a separate PRIVATE Vercel Blob store (ENQUIRIES_READ_WRITE_TOKEN).
 *   This computer: .data/enquiries/, which is never pushed.
 */
const token = () => process.env.ENQUIRIES_READ_WRITE_TOKEN;
export const enquiriesReady = () => Boolean(token()) || !process.env.VERCEL;

const LOCAL = path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "enquiries");
const MAX_SHOWN = 500;
const validId = (id: string) => /^\d{13}-[0-9a-f-]{36}$/.test(id);
const blobPath = (id: string) => `enquiries/${id}.json`;
const localPath = (id: string) => path.join(/* turbopackIgnore: true */ LOCAL, `${id}.json`);

async function readOne(id: string): Promise<Enquiry | null> {
  if (!validId(id)) return null;
  if (token()) {
    const found = await get(blobPath(id), { access: "private", token: token(), useCache: false });
    return found?.stream ? new Response(found.stream).json() : null;
  }
  const body = await readFile(localPath(id), "utf8").catch(() => null);
  return body ? JSON.parse(body) : null;
}

export async function writeEnquiry(e: Enquiry) {
  if (!enquiriesReady() || !validId(e.id)) throw new Error("Enquiry storage is not connected");
  const body = JSON.stringify(e);
  if (token()) {
    await put(blobPath(e.id), body, { access: "private", token: token(), contentType: "application/json", allowOverwrite: true });
    return;
  }
  await mkdir(LOCAL, { recursive: true });
  await writeFile(localPath(e.id), body);
}

/** Newest first. */
export async function readEnquiries(): Promise<Enquiry[]> {
  if (!enquiriesReady()) return [];
  let ids: string[] = [];
  if (token()) {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: "enquiries/", token: token(), cursor });
      ids.push(...page.blobs.map((b) => path.basename(b.pathname, ".json")));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  } else {
    ids = (await readdir(LOCAL).catch(() => [] as string[])).map((n) => path.basename(n, ".json"));
  }
  ids = ids.filter(validId).sort().reverse().slice(0, MAX_SHOWN);

  const out: Enquiry[] = [];
  for (let i = 0; i < ids.length; i += 25) {
    const batch = await Promise.all(ids.slice(i, i + 25).map(readOne));
    out.push(...batch.filter((e): e is Enquiry => e !== null));
  }
  return out;
}

export async function updateEnquiry(id: string, patch: Pick<Enquiry, "status" | "note">) {
  const old = await readOne(id);
  if (!old) return false;
  await writeEnquiry({ ...old, ...patch });
  return true;
}

export async function deleteEnquiry(id: string) {
  if (!validId(id)) return;
  if (token()) await del(blobPath(id), { token: token() });
  else await rm(localPath(id), { force: true });
}
