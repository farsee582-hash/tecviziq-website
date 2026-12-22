"use client";

import { useRef, useState } from "react";
import { IMAGE_TYPES, VIDEO_TYPES, type Media } from "@/lib/work-types";
import { inputClass } from "./ui";
import { uploadFile } from "./upload";

export function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl border border-line bg-bg p-5 sm:p-7">
      <h2 className="text-lg font-medium text-fg">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function Field({ label, value, onChange, max, rows, placeholder, hint }: { label: string; value: string; onChange: (v: string) => void; max: number; rows?: number; placeholder?: string; hint?: string }) {
  const props = { value, maxLength: max, placeholder, className: inputClass };
  return (
    <label className="block text-sm font-medium text-fg">
      {label}
      {rows ? <textarea {...props} rows={rows} onChange={(e) => onChange(e.target.value)} /> : <input {...props} onChange={(e) => onChange(e.target.value)} />}
      {hint && <span className="mt-1.5 block font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Preview({ media }: { media: Media }) {
  return media.type === "video" ? (
    <video src={`${media.url}#t=0.1`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} alt="" className="h-full w-full object-cover" />
  );
}

export type UploadProps = { cloud: boolean; busy: (n: 1 | -1) => void; onError: (message: string) => void };

/** Dashed box that takes a click or dropped files. */
function DropBox({ label, accept, multiple, percent, onFiles }: { label: string; accept: string[]; multiple?: boolean; percent: number | null; onFiles: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={percent !== null}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const files = [...e.dataTransfer.files];
          if (files.length) onFiles(multiple ? files : files.slice(0, 1));
        }}
        className={`flex min-h-32 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 text-center text-sm transition-colors ${over ? "border-bronze bg-surface-2" : "border-fg/30 bg-surface hover:border-bronze"}`}
      >
        <span className="font-medium text-fg">{percent === null ? label : `Uploading ${Math.round(percent)}%`}</span>
        <span className="text-muted">{percent === null ? "Click to choose, or drop here" : "Keep this page open"}</span>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        aria-label={label}
        accept={accept.join(",")}
        multiple={multiple}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}

function useUploader({ cloud, busy, onError }: UploadProps) {
  const [percent, setPercent] = useState<number | null>(null);
  const send = async (files: File[], onDone: (m: Media) => void) => {
    onError("");
    busy(1);
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      setPercent((i / files.length) * 100);
      try {
        onDone(await uploadFile(file, cloud, (p) => setPercent(((i + p / 100) / files.length) * 100)));
      } catch (e) {
        failed.push(e instanceof Error ? e.message : `${file.name}: upload failed.`);
      }
    }
    setPercent(null);
    busy(-1);
    if (failed.length) onError(failed.join(" "));
  };
  return { percent, send };
}

export function Slot({ label, value, accept, onChange, ...rest }: UploadProps & { label: string; value: Media | null; accept: string[]; onChange: (m: Media | null) => void }) {
  const { percent, send } = useUploader(rest);
  if (!value) return <DropBox label={`Add ${label.toLowerCase()}`} accept={accept} percent={percent} onFiles={(f) => send(f, onChange)} />;
  return (
    <div>
      <div className="aspect-[16/10] overflow-hidden rounded-xl bg-surface-2"><Preview media={value} /></div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="font-medium text-fg">{label}</span>
        <button type="button" onClick={() => onChange(null)} className="min-h-11 px-2 font-medium text-red-700 hover:underline">Remove</button>
      </div>
    </div>
  );
}

export function Gallery({ items, update, ...rest }: UploadProps & { items: Media[]; update: (fn: (m: Media[]) => Media[]) => void }) {
  const { percent, send } = useUploader(rest);
  const move = (i: number, to: number) =>
    update((all) => {
      const next = [...all];
      [next[i], next[to]] = [next[to], next[i]];
      return next;
    });
  return (
    <>
      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {items.map((m, i) => (
            <li key={m.url}>
              <div className="aspect-square overflow-hidden rounded-xl bg-surface-2"><Preview media={m} /></div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span>
                  <button type="button" aria-label={`Move item ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)} className="h-11 w-9 disabled:opacity-30">←</button>
                  <button type="button" aria-label={`Move item ${i + 1} later`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} className="h-11 w-9 disabled:opacity-30">→</button>
                </span>
                <button type="button" aria-label={`Remove item ${i + 1}`} onClick={() => update((all) => all.filter((x) => x.url !== m.url))} className="min-h-11 px-1 font-medium text-red-700 hover:underline">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <DropBox label="Add photos and videos" accept={[...IMAGE_TYPES, ...VIDEO_TYPES]} multiple percent={percent} onFiles={(f) => send(f, (m) => update((all) => [...all, m]))} />
    </>
  );
}
