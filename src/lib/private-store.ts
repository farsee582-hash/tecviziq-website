import "server-only";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";

/**
 * Records that hold personal details (enquiries, chats), so they never go in the
 * public store used for photos. Each one is its own file.
 *   Live site: a separate PRIVATE Vercel Blob store (ENQUIRIES_READ_WRITE_TOKEN).
 *   This computer: .data/<folder>/, which is never pushed.
 */
const token = () => process.env.ENQUIRIES_READ_WRITE_TOKEN;
export const privateStorageReady = () => Boolean(token()) || !process.env.VERCEL;

/** Ids start with the time in milliseconds, so sorting by id sorts by date. */
export const validId = (id: unknown): id is string => typeof id === "string" && /^\d{13}-[0-9a-f-]{36}$/.test(id);

export function privateStore<T>(folder: string) {
  const LOCAL = path.join(/* turbopackIgnore: true */ process.cwd(), ".data", folder);
  const blobPath = (id: string) => `${folder}/${id}.json`;
  const localPath = (id: string) => path.join(/* turbopackIgnore: true */ LOCAL, `${id}.json`);

  async function read(id: string): Promise<T | null> {
    if (!validId(id) || !privateStorageReady()) return null;
    if (token()) {
      const found = await get(blobPath(id), { access: "private", token: token(), useCache: false });
      return found?.stream ? new Response(found.stream).json() : null;
    }
    const body = await readFile(localPath(id), "utf8").catch(() => null);
    return body ? JSON.parse(body) : null;
  }

  async function write(id: string, value: T) {
    if (!privateStorageReady() || !validId(id)) throw new Error("Private storage is not connected");
    const body = JSON.stringify(value);
    if (token()) {
      await put(blobPath(id), body, { access: "private", token: token(), contentType: "application/json", allowOverwrite: true });
      return;
    }
    await mkdir(LOCAL, { recursive: true });
    await writeFile(localPath(id), body);
  }

  /** Newest first. */
  async function readLatest(max: number): Promise<T[]> {
    if (!privateStorageReady()) return [];
    let ids: string[] = [];
    if (token()) {
      let cursor: string | undefined;
      do {
        const page = await list({ prefix: `${folder}/`, token: token(), cursor });
        ids.push(...page.blobs.map((b) => path.basename(b.pathname, ".json")));
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
    } else {
      ids = (await readdir(LOCAL).catch(() => [] as string[])).map((n) => path.basename(n, ".json"));
    }
    ids = ids.filter(validId).sort().reverse().slice(0, max);

    const out: T[] = [];
    for (let i = 0; i < ids.length; i += 25) {
      const batch = await Promise.all(ids.slice(i, i + 25).map(read));
      out.push(...batch.filter((e): e is Awaited<T> & {} => e !== null) as T[]);
    }
    return out;
  }

  async function remove(id: string) {
    if (!validId(id)) return;
    if (token()) await del(blobPath(id), { token: token() });
    else await rm(localPath(id), { force: true });
  }

  return { read, write, readLatest, remove };
}
