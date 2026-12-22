"use client";

import { useEffect, useState, useTransition } from "react";
import { services } from "@/lib/site";
import { IMAGE_TYPES, VIDEO_TYPES, type Work, type WorkInput } from "@/lib/work-types";
import { deleteWork, moveWork, saveWork, setShowConcepts } from "./actions";
import { Field, Gallery, Group, Preview, Slot } from "./controls";
import { primaryClass, quietClass } from "./ui";

const blank = (): WorkInput => ({
  title: "", client: "", category: "", services: [], year: String(new Date().getFullYear()), summary: "", challenge: "",
  approach: "", focus: [], cover: null, media: [], before: null, after: null, published: false,
});

export function ProjectsPanel({ works, showConcepts, cloud, storage, setDirty }: { works: Work[]; showConcepts: boolean; cloud: boolean; storage: boolean; setDirty: (dirty: boolean) => void }) {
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
        setDirty={setDirty}
        onClose={(message) => {
          setDirty(false);
          setEditing(null);
          setNotice(message);
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  return (
    <div className="max-w-4xl">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-medium text-fg">Projects</h1>
        <button type="button" className={primaryClass} disabled={!storage} onClick={() => { setNotice(""); setEditing(blank()); }}>Add a project</button>
      </header>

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

function Editor({ initial, cloud, setDirty, onClose }: { initial: WorkInput; cloud: boolean; setDirty: (dirty: boolean) => void; onClose: (message: string) => void }) {
  const [work, setWork] = useState(initial);
  const [focus, setFocus] = useState(initial.focus.join("\n"));
  const [error, setError] = useState("");
  const [uploads, setUploads] = useState(0);
  const [saving, start] = useTransition();
  const dirty = work !== initial || focus !== initial.focus.join("\n");
  const set = (patch: Partial<WorkInput>) => setWork((w) => ({ ...w, ...patch }));
  const busy = (n: 1 | -1) => setUploads((u) => u + n);

  useEffect(() => setDirty(dirty), [dirty, setDirty]);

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
    <div className="max-w-3xl pb-28">
      <button type="button" onClick={() => (!dirty || confirm("Leave without saving your changes?")) && onClose("")} className="min-h-11 text-sm font-medium text-burgundy hover:underline">← Projects</button>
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

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg lg:left-64">
        <div className="flex max-w-3xl flex-wrap items-center justify-end gap-3 px-5 py-4 lg:px-10">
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
