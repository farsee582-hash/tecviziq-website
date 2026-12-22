import { upload } from "@vercel/blob/client";
import { IMAGE_TYPES, MAX_UPLOAD_MB, VIDEO_TYPES, type Media } from "@/lib/work-types";

const MAX_SIDE = 2400;

/** Shrinks big photos to web size in the browser, so pages stay fast. GIFs are left alone. */
async function prepareImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name}: this image could not be opened.`);
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  if (file.type === "image/gif") return { blob: file, width: bmp.width, height: bmp.height };
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  const webp = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  // Some browsers cannot write WebP and return PNG. Keep the original if that is no smaller.
  const smaller = webp && (scale < 1 || webp.size < file.size);
  return smaller ? { blob: webp, width, height } : { blob: file, width: scale < 1 ? width : Math.round(width / scale), height: Math.round(height / scale) };
}

function videoSize(file: File) {
  return new Promise<{ width?: number; height?: number }>((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (size: { width?: number; height?: number }) => {
      URL.revokeObjectURL(url);
      resolve(size);
    };
    v.preload = "metadata";
    v.onloadedmetadata = () => done({ width: v.videoWidth || undefined, height: v.videoHeight || undefined });
    v.onerror = () => done({});
    v.src = url;
  });
}

function putLocal(blob: Blob, onProgress: (percent: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", "/api/admin/upload");
    xhr.setRequestHeader("content-type", blob.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    xhr.onerror = () => reject(new Error("The upload was interrupted. Try again."));
    xhr.onload = () => {
      const body = (() => {
        try {
          return JSON.parse(xhr.responseText) as { url?: string; error?: string };
        } catch {
          return {};
        }
      })();
      if (body.url) resolve(body.url);
      else reject(new Error(body.error ?? "Upload failed. Try again."));
    };
    xhr.send(blob);
  });
}

export async function uploadFile(file: File, cloud: boolean, onProgress: (percent: number) => void): Promise<Media> {
  const isImage = IMAGE_TYPES.includes(file.type);
  if (!isImage && !VIDEO_TYPES.includes(file.type)) throw new Error(`${file.name}: use JPG, PNG, WebP, GIF, MP4, WebM or MOV.`);

  const { blob, width, height } = isImage ? await prepareImage(file) : { blob: file, ...(await videoSize(file)) };
  if (blob.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`${file.name}: files can be up to ${MAX_UPLOAD_MB} MB.`);

  let url: string;
  if (cloud) {
    const ext = blob.type.split("/")[1].replace("jpeg", "jpg").replace("quicktime", "mov");
    const result = await upload(`works/${crypto.randomUUID()}.${ext}`, blob, {
      access: "public",
      handleUploadUrl: "/api/admin/upload",
      contentType: blob.type,
      multipart: blob.size > 20 * 1024 * 1024,
      onUploadProgress: (e) => onProgress(e.percentage),
    });
    url = result.url;
  } else {
    url = await putLocal(blob, onProgress);
  }
  return { url, type: isImage ? "image" : "video", width, height };
}
