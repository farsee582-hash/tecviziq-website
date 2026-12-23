"use client";

import { useEffect, useState, useTransition } from "react";
import type { Field as FieldDef, Section } from "@/lib/content-schema";
import { IMAGE_TYPES, VIDEO_TYPES, type Media } from "@/lib/work-types";
import { saveSection } from "./actions";
import { Field, Slot, type UploadProps } from "./controls";
import { primaryClass, quietClass } from "./ui";

type Values = Record<string, unknown>;
type Item = Values & { _key: string };

const newKey = () => crypto.randomUUID();
const blankItem = (fields: FieldDef[]): Item => ({
  ...Object.fromEntries(fields.map((f) => [f.key, f.type === "image" || f.type === "video" ? null : ""])),
  _key: newKey(),
});

// Lists get a hidden key per item so typing and uploads follow an item when it moves.
const withKeys = (section: Section, value: Values): Values =>
  Object.fromEntries(
    section.fields.map((f) => [f.key, f.type === "list" ? (value[f.key] as Values[]).map((v, i) => ({ ...v, _key: `saved-${i}` })) : value[f.key]]),
  );

export function ContentPanel({ section, value, cloud, storage, setDirty }: { section: Section; value: Values; cloud: boolean; storage: boolean; setDirty: (dirty: boolean) => void }) {
  const [initial] = useState(() => withKeys(section, value));
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const [uploads, setUploads] = useState(0);
  const [saving, start] = useTransition();
  const dirty = form !== saved;
  useEffect(() => setDirty(dirty), [dirty, setDirty]);

  const set = (key: string, next: unknown | ((old: unknown) => unknown)) => {
    setMessage(null);
    setForm((f) => ({ ...f, [key]: typeof next === "function" ? next(f[key]) : next }));
  };
  const rest: UploadProps = { cloud, busy: (n) => setUploads((u) => u + n), onError: (text) => setMessage(text ? { text, bad: true } : null) };

  const save = () =>
    start(async () => {
      setMessage(null);
      const sending = form;
      try {
        const r = await saveSection(section.id, sending);
        if (!r.ok) return setMessage({ text: r.error, bad: true });
        setSaved(sending);
        setMessage({ text: "Saved. The website is updated.", bad: false });
      } catch {
        setMessage({ text: "Could not save. Check your connection and try again. Your changes are still here.", bad: true });
      }
    });

  return (
    <div className="max-w-3xl pb-28">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-medium text-fg">{section.title}</h1>
        {section.path && <a href={section.path} target="_blank" rel="noopener" className={quietClass}>View page</a>}
      </div>
      {section.intro && <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{section.intro}</p>}

      <div className="mt-6 space-y-6 rounded-2xl border border-line bg-bg p-5 sm:p-7">
        {section.fields.map((f) =>
          f.type === "list" ? (
            <ListField key={f.key} field={f} items={form[f.key] as Item[]} update={(fn) => set(f.key, (old: unknown) => fn(old as Item[]))} upload={rest} />
          ) : (
            <OneField key={f.key} field={f} value={form[f.key]} onChange={(v) => set(f.key, v)} upload={rest} />
          ),
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg lg:left-64">
        <div className="flex max-w-3xl flex-wrap items-center justify-end gap-3 px-5 py-4 lg:px-10">
          <p role={message?.bad ? "alert" : "status"} className={`flex-1 basis-60 text-sm ${message?.bad ? "text-red-700" : "text-burgundy"}`}>
            {message?.text ?? (dirty ? "You have unsaved changes." : "")}
          </p>
          <button type="button" className={primaryClass} disabled={!dirty || saving || uploads > 0 || !storage} onClick={save}>
            {uploads > 0 ? "Uploading…" : saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function OneField({ field: f, value, onChange, upload }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; upload: UploadProps }) {
  if (f.type === "image" || f.type === "video") {
    return (
      <div>
        <Slot {...upload} label={f.label} value={value as Media | null} accept={f.type === "image" ? IMAGE_TYPES : VIDEO_TYPES} onChange={onChange} />
        {f.hint && <p className="mt-1.5 text-sm text-muted">{f.hint}</p>}
      </div>
    );
  }
  if (f.type === "toggle") {
    return (
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-fg">
        <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-burgundy" />
        {f.label}
      </label>
    );
  }
  if (f.type === "lines") {
    const lines = value as string[];
    return <Field label={f.label} hint={f.hint} value={lines.join("\n")} max={3000} rows={Math.min(10, Math.max(3, lines.length + 1))} onChange={(v) => onChange(v.split("\n"))} />;
  }
  const long = f.type === "area";
  return <Field label={f.required ? f.label : `${f.label} (optional)`} hint={f.hint} value={value as string} max={f.max ?? 300} rows={long ? ((f.max ?? 0) > 1000 ? 8 : 3) : undefined} onChange={onChange} />;
}

function ListField({ field: f, items, update, upload }: { field: FieldDef; items: Item[]; update: (fn: (items: Item[]) => Item[]) => void; upload: UploadProps }) {
  const fields = f.fields ?? [];
  const name = f.itemName ?? "item";
  const full = items.length >= (f.max ?? 20);
  const swap = (i: number, to: number) =>
    update((all) => {
      const next = [...all];
      [next[i], next[to]] = [next[to], next[i]];
      return next;
    });
  return (
    <section>
      <h2 className="text-lg font-medium text-fg">{f.label}</h2>
      {f.hint && <p className="mt-1 text-sm text-muted">{f.hint}</p>}
      <ol className="mt-4 space-y-4">
        {items.map((item, i) => (
          <li key={item._key} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium capitalize text-muted">{name} {i + 1}</span>
              <span className="text-sm">
                <button type="button" aria-label={`Move ${name} ${i + 1} up`} disabled={i === 0} onClick={() => swap(i, i - 1)} className="h-11 w-11 disabled:opacity-30">↑</button>
                <button type="button" aria-label={`Move ${name} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => swap(i, i + 1)} className="h-11 w-11 disabled:opacity-30">↓</button>
                <button type="button" aria-label={`Remove ${name} ${i + 1}`} onClick={() => update((all) => all.filter((x) => x._key !== item._key))} className="min-h-11 px-2 font-medium text-red-700 hover:underline">Remove</button>
              </span>
            </div>
            <div className="mt-2 space-y-4">
              {fields.map((sub) => (
                <OneField key={sub.key} field={sub} value={item[sub.key]} upload={upload} onChange={(v) => update((all) => all.map((x) => (x._key === item._key ? { ...x, [sub.key]: v } : x)))} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className={`${quietClass} mt-4`} disabled={full} onClick={() => update((all) => [...all, blankItem(fields)])}>Add {name}</button>
      {full && <span className="ml-3 text-sm text-muted">Up to {f.max}.</span>}
    </section>
  );
}
