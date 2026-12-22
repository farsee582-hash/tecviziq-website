"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { services } from "@/lib/site";
import { IMAGE_TYPES, VIDEO_TYPES, type Media, type Work, type WorkInput } from "@/lib/work-types";
import { deleteWork, moveWork, saveWork, setShowConcepts, signOut } from "./actions";
import { inputClass, primaryClass, quietClass } from "./ui";
import { uploadFile } from "./upload";

const blank = (): WorkInput => ({
  title: "", client: "", category: "", services: [], year: String(new Date().getFullYear()), summary: "", challenge: "",
  approach: "", focus: [], cover: null, media: [], before: null, after: null, published: false,
});

export function AdminApp({ works, showConcepts, cloud, storage }: { works: Work[]; showConcepts: boolean; cloud: boolean; storage: boolean }) {
  const [editing, setEditing] = useState<WorkInput | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  const live = works.filter((w) => w.published).length;

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, done = "") =>
    start(async () => {
      try {
        const r = await task();
        setNotice(r.ok ? done : (r.error ?? "Something went wrong."));
      } catch {
        setNotice("Could not reach the server. Check your connection and try again.");
      }
    });

  if (editing) {
    return (
      <Editor
        key={editing.id ?? "new"}
        initial={editing}
        cloud={cloud}
        onClose={(message) => {
          setEditing(null);
          setNotice(message);
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-medium text-fg">Your works</h1>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={quietClass} disabled={pending} onClick={() => start(() => signOut())}>Sign out</button>
          <button type="button" className={primaryClass} disabled={!storage} onClick={() => { setNotice(""); setEditing(blank()); }}>Add a project</button>
        </div>
      </header>

      {!storage && (
        <p role="alert" className="mt-6 rounded-xl border border-line bg-bg p-4 text-sm text-fg">
          Storage is not connected, so nothing can be saved here yet. Connect a Vercel Blob store to this project, then redeploy.
        </p>
      )}
      <p role="status" className="mt-4 min-h-6 text-sm text-burgundy">{notice}</p>

      {works.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-fg/25 bg-bg px-6 py-16 text-center">
          <p className="text-lg text-fg">No projects yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">Add your first one. It stays a draft until you publish it.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {works.map((w, i) => (
            <li key={w.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-2">{w.cover && <Preview media={w.cover} />}</div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-medium text-fg">{w.title}</p>
                <p className="mt-0.5 text-sm text-muted">
                  <span className={w.published ? "font-medium text-burgundy" : ""}>{w.published ? "Published" : "Draft"}</span>
                  {w.client && `, ${w.client}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-label={`Move ${w.title} up`} disabled={pending || i === 0} onClick={() => run(() => moveWork(w.id, -1))} className={`${quietClass} w-11 px-0!`}>↑</button>
                <button type="button" aria-label={`Move ${w.title} down`} disabled={pending || i === works.length - 1} onClick={() => run(() => moveWork(w.id, 1))} className={`${quietClass} w-11 px-0!`}>↓</button>
                {w.published && <a href={`/work/${w.slug}`} target="_blank" rel="noopener" className={quietClass}>View</a>}
                <button type="button" disabled={pending} onClick={() => { setNotice(""); setEditing(w); }} className={quietClass}>Edit</button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => confirm(`Delete "${w.title}" and its files? This cannot be undone.`) && run(() => deleteWork(w.id), "Project deleted.")}
                  className={`${quietClass} text-red-700!`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label className="mt-8 flex items-start gap-3 text-sm text-cream">
        <input type="checkbox" checked={showConcepts} disabled={pending || !storage} onChange={(e) => { const on = e.target.checked; run(() => setShowConcepts(on), on ? "Concept projects are shown." : "Concept projects are hidden."); }} className="mt-0.5 h-5 w-5 accent-burgundy" />
        <span>
          Show the sample concept projects after your own
          {live === 0 && <span className="block text-muted">They stay visible until you publish a project, so the Work page is never empty.</span>}
        </span>
      </label>
    </div>
  );
}

/* ───────── Editor ───────── */

function Editor({ initial, cloud, onClose }: { initial: WorkInput; cloud: boolean; onClose: (message: string) => void }) {
  const [work, setWork] = useState(initial);
  const [focus, setFocus] = useState(initial.focus.join("\n"));
  const [error, setError] = useState("");
  const [uploads, setUploads] = useState(0);
  const [saving, start] = useTransition();
  const dirty = work !== initial || focus !== initial.focus.join("\n");
  const set = (patch: Partial<WorkInput>) => setWork((w) => ({ ...w, ...patch }));
  const busy = (n: 1 | -1) => setUploads((u) => u + n);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = (published: boolean) =>
    start(async () => {
      setError("");
      try {
        const r = await saveWork({ ...work, published, focus: focus.split("\n") });
        if (r.ok) onClose(published ? "Published. It is now on your Work page." : "Draft saved. It is not on the website.");
        else setError(r.error);
      } catch {
        setError("Could not save. Check your connection and try again. Your text is still here.");
      }
    });

  const slot = { cloud, busy, onError: setError };

  return (
    <div className="mx-auto max-w-3xl px-5 pb-36 pt-10">
      <button type="button" onClick={() => (!dirty || confirm("Leave without saving your changes?")) && onClose("")} className="min-h-11 text-sm font-medium text-burgundy hover:underline">← Your works</button>
      <h1 className="mt-2 font-display text-2xl font-medium text-fg">{initial.id ? "Edit project" : "New project"}</h1>

      <Group title="Cover" hint="The main picture or video. Landscape works best.">
        <Slot {...slot} label="Cover" value={work.cover} accept={[...IMAGE_TYPES, ...VIDEO_TYPES]} onChange={(cover) => set({ cover })} />
      </Group>

      <Group title="Details">
        <Field label="Project title" value={work.title} onChange={(title) => set({ title })} max={140} placeholder="Launch film for a jewellery collection" />
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Client" value={work.client} onChange={(client) => set({ client })} max={100} placeholder="Client name or type" />
          <Field label="Category" value={work.category} onChange={(category) => set({ category })} max={60} placeholder="Brand film" />
          <Field label="Year" value={work.year} onChange={(year) => set({ year })} max={9} />
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-fg">Services</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {services.map((s) => (
              <label key={s.slug} className="flex min-h-11 items-center gap-2.5 text-sm text-cream">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-burgundy"
                  checked={work.services.includes(s.title)}
                  onChange={(e) => set({ services: e.target.checked ? [...work.services, s.title] : work.services.filter((t) => t !== s.title) })}
                />
                {s.title}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Short summary" value={work.summary} onChange={(summary) => set({ summary })} max={400} rows={2} />
      </Group>

      <Group title="Photos and videos" hint="Shown on the project page in this order.">
        <Gallery {...slot} items={work.media} update={(fn) => setWork((w) => ({ ...w, media: fn(w.media) }))} />
      </Group>

      <Group title="The story" hint="All optional. Empty parts are left off the page.">
        <Field label="The challenge" value={work.challenge} onChange={(challenge) => set({ challenge })} max={3000} rows={4} />
        <Field label="Our approach" value={work.approach} onChange={(approach) => set({ approach })} max={3000} rows={4} />
        <Field label="Highlights, one per line" value={focus} onChange={setFocus} max={500} rows={3} placeholder={"12 reels delivered\n3-day shoot"} />
      </Group>

      <Group title="Before and after" hint="Optional. Add both to show a comparison slider.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Slot {...slot} label="Before" value={work.before} accept={IMAGE_TYPES} onChange={(before) => set({ before })} />
          <Slot {...slot} label="After" value={work.after} accept={IMAGE_TYPES} onChange={(after) => set({ after })} />
        </div>
      </Group>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-end gap-3 px-5 py-4">
          <p role="alert" className="flex-1 basis-60 text-sm text-red-700">{error}</p>
          <button type="button" className={quietClass} disabled={saving || uploads > 0} onClick={() => save(false)}>{initial.published ? "Unpublish" : "Save draft"}</button>
          <button type="button" className={primaryClass} disabled={saving || uploads > 0} onClick={() => save(true)}>
            {uploads > 0 ? "Uploading…" : saving ? "Saving…" : initial.published ? "Save changes" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl border border-line bg-bg p-5 sm:p-7">
      <h2 className="text-lg font-medium text-fg">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, value, onChange, max, rows, placeholder }: { label: string; value: string; onChange: (v: string) => void; max: number; rows?: number; placeholder?: string }) {
  const props = { value, maxLength: max, placeholder, className: inputClass };
  return (
    <label className="block text-sm font-medium text-fg">
      {label}
      {rows ? <textarea {...props} rows={rows} onChange={(e) => onChange(e.target.value)} /> : <input {...props} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

function Preview({ media }: { media: Media }) {
  return media.type === "video" ? (
    <video src={`${media.url}#t=0.1`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media.url} alt="" className="h-full w-full object-cover" />
  );
}

type UploadProps = { cloud: boolean; busy: (n: 1 | -1) => void; onError: (message: string) => void };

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

function Slot({ label, value, accept, onChange, ...rest }: UploadProps & { label: string; value: Media | null; accept: string[]; onChange: (m: Media | null) => void }) {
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

function Gallery({ items, update, ...rest }: UploadProps & { items: Media[]; update: (fn: (m: Media[]) => Media[]) => void }) {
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
