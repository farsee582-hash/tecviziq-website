import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { handleUpload } from "@vercel/blob/client";
import { isAdmin } from "@/lib/admin-auth";
import { IMAGE_TYPES, MAX_UPLOAD_MB, VIDEO_TYPES } from "@/lib/work-types";
import { LOCAL_UPLOADS, storageReady, usesBlob } from "@/lib/works-store";

const ALLOWED = [...IMAGE_TYPES, ...VIDEO_TYPES];
const MAX = MAX_UPLOAD_MB * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
};
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Live site: hands the browser a short-lived token so files go straight to Vercel Blob. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return fail("Please sign in again.", 401);
  if (!usesBlob()) return fail("Storage is not connected.", 503);
  try {
    const result = await handleUpload({
      body: await request.json(),
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^works\/[a-z0-9-]+\.[a-z0-9]+$/.test(pathname)) throw new Error("Bad file name");
        return { allowedContentTypes: ALLOWED, maximumSizeInBytes: MAX, addRandomSuffix: true };
      },
    });
    return Response.json(result);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Upload failed", 400);
  }
}

/** This computer: saves the file into public/uploads. */
export async function PUT(request: Request) {
  if (!(await isAdmin())) return fail("Please sign in again.", 401);
  if (usesBlob() || !storageReady()) return fail("Storage is not connected.", 503);
  const ext = EXT[request.headers.get("content-type") ?? ""];
  if (!ext || !request.body) return fail("Use JPG, PNG, WebP, AVIF, GIF, MP4, WebM or MOV.", 415);

  await mkdir(LOCAL_UPLOADS, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  const file = path.join(/* turbopackIgnore: true */ LOCAL_UPLOADS, name);
  let size = 0;
  const limit = new Transform({
    transform(chunk, _enc, done) {
      size += chunk.length;
      done(size > MAX ? new Error("too large") : null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(request.body as Parameters<typeof Readable.fromWeb>[0]), limit, createWriteStream(file));
  } catch {
    await rm(file, { force: true });
    return fail(size > MAX ? `Files can be up to ${MAX_UPLOAD_MB} MB.` : "Upload failed.", size > MAX ? 413 : 500);
  }
  return Response.json({ url: `/uploads/${name}` });
}
