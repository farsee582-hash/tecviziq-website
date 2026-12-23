"use client";

import { useEffect, useState, useTransition } from "react";
import { STATUSES, type Enquiry, type EnquiryStatus } from "@/lib/enquiry-types";
import { deleteEnquiry, saveEnquiry } from "./actions";
import { Field } from "./controls";
import { inputClass, primaryClass, quietClass } from "./ui";

export const statusName: Record<EnquiryStatus, string> = { new: "New", contacted: "Contacted", won: "Won", lost: "Lost" };
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
export const when = (iso: string) => day.format(new Date(iso));
export const titleOf = (e: Enquiry) => e.name || "Brief from the home page";

/** Spreadsheet apps run cells that start with = + - @, so those get a leading quote. */
function toCsv(list: Enquiry[]) {
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const head = ["Date (UAE)", "Status", "Name", "Email", "Phone", "Company", "Services", "Budget", "Timing", "Message", "Note"];
  const rows = list.map((e) => [when(e.createdAt), statusName[e.status], e.name, e.email, e.phone, e.company, e.services.join(", "), e.budget, e.timing, e.message, e.note]);
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

export function download(name: string, body: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function EnquiriesPanel({ enquiries, ready, setDirty, openId, setOpenId, hasChat, openChat }: { enquiries: Enquiry[]; ready: boolean; setDirty: (dirty: boolean) => void; openId: string | null; setOpenId: (id: string | null) => void; hasChat: (id: string) => boolean; openChat: (id: string) => void }) {
  const [filter, setFilter] = useState<EnquiryStatus | "all">("all");
  const [query, setQuery] = useState("");
  const open = enquiries.find((e) => e.id === openId);
  if (open) return <Detail key={open.id} enquiry={open} setDirty={setDirty} onOpenChat={open.chatId && hasChat(open.chatId) ? () => openChat(open.chatId!) : undefined} onClose={() => { setDirty(false); setOpenId(null); window.scrollTo(0, 0); }} />;

  const q = query.trim().toLowerCase();
  const shown = enquiries.filter((e) => (filter === "all" || e.status === filter) && (!q || [e.name, e.email, e.phone, e.company, e.message].join(" ").toLowerCase().includes(q)));

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-medium text-fg">Enquiries</h1>
        <button type="button" className={quietClass} disabled={!shown.length} onClick={() => download("tecviziq-enquiries.csv", toCsv(shown), "text/csv")}>Download for Excel</button>
      </div>
      {!ready && <p role="alert" className="mt-5 rounded-xl border border-line bg-bg p-4 text-sm text-fg">Private storage for enquiries is not connected yet, so new enquiries are not being saved here. WhatsApp still works.</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
        {(["all", ...STATUSES] as const).map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={`min-h-11 rounded-full border px-4 text-sm ${filter === s ? "border-fg bg-fg text-bg" : "border-fg/25 bg-bg text-fg hover:border-fg"}`}>
            {s === "all" ? "All" : statusName[s]} {s === "all" ? enquiries.length : enquiries.filter((e) => e.status === s).length}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-medium text-fg">
        Search
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, email, company or message" className={inputClass} />
      </label>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-fg/25 bg-bg px-6 py-14 text-center">
          <p className="text-lg text-fg">{enquiries.length ? "Nothing matches" : "No enquiries yet"}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{enquiries.length ? "Try another status or search." : "Messages from the contact form, the brief builder and Vision will appear here."}</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {shown.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => { setOpenId(e.id); window.scrollTo(0, 0); }} className="flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 p-4 text-left hover:bg-surface sm:px-5">
                <span className="min-w-0 flex-1 basis-52">
                  <span className="block truncate font-medium text-fg">{titleOf(e)}{e.company && <span className="font-normal text-muted">, {e.company}</span>}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{e.message || e.services.join(", ")}</span>
                </span>
                <span className={`text-sm ${e.status === "new" ? "font-semibold text-burgundy" : "text-muted"}`}>{statusName[e.status]}</span>
                <span className="text-sm text-muted">{when(e.createdAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Detail({ enquiry: e, setDirty, onClose, onOpenChat }: { enquiry: Enquiry; setDirty: (dirty: boolean) => void; onClose: () => void; onOpenChat?: () => void }) {
  const [status, setStatus] = useState(e.status);
  const [note, setNote] = useState(e.note);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const dirty = status !== e.status || note !== e.note;
  useEffect(() => setDirty(dirty), [dirty, setDirty]);

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, done: () => void) =>
    start(async () => {
      try {
        const r = await task();
        if (r.ok) done();
        else setMessage(r.error ?? "Something went wrong.");
      } catch {
        setMessage("Could not reach the server. Try again.");
      }
    });

  const digits = e.phone.replace(/\D/g, "");
  const hello = encodeURIComponent(`Hi ${e.name}, thanks for contacting Tecviziq.`);
  const rows = [["Email", e.email], ["Phone", e.phone], ["Company", e.company], ["Services", e.services.join(", ")], ["Budget", e.budget], ["Start", e.timing], ["Received", when(e.createdAt)]].filter(([, v]) => v);

  return (
    <div className="max-w-3xl">
      <button type="button" onClick={() => (!dirty || confirm("Leave without saving your changes?")) && onClose()} className="min-h-11 text-sm font-medium text-burgundy hover:underline">← Enquiries</button>
      <h1 className="mt-2 break-words font-display text-2xl font-medium text-fg">{titleOf(e)}</h1>
      <div className="mt-5 flex flex-wrap gap-3">
        {e.email && <a className={primaryClass} href={`mailto:${e.email}?subject=${encodeURIComponent("Your enquiry to Tecviziq")}`}>Reply by email</a>}
        {digits.length >= 8 && <a className={quietClass} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${digits}?text=${hello}`}>Reply on WhatsApp</a>}
        {onOpenChat && <button type="button" className={quietClass} onClick={onOpenChat}>Read the chat</button>}
      </div>
      {e.source === "brief" && <p className="mt-4 text-sm text-muted">This visitor used the brief builder, which does not ask for contact details. Look for the same message in WhatsApp.</p>}

      <dl className="mt-6 grid gap-x-8 gap-y-4 rounded-2xl border border-line bg-bg p-5 sm:grid-cols-2 sm:p-7">
        {rows.map(([k, v]) => (
          <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 break-words text-fg">{v}</dd></div>
        ))}
        {e.message && <div className="sm:col-span-2"><dt className="text-sm text-muted">Message</dt><dd className="mt-1 whitespace-pre-line break-words leading-relaxed text-fg">{e.message}</dd></div>}
      </dl>

      <div className="mt-6 space-y-5 rounded-2xl border border-line bg-bg p-5 sm:p-7">
        <label className="block text-sm font-medium text-fg">
          Status
          <select value={status} onChange={(x) => { setMessage(""); setStatus(x.target.value as EnquiryStatus); }} className={inputClass}>
            {STATUSES.map((s) => <option key={s} value={s}>{statusName[s]}</option>)}
          </select>
        </label>
        <Field label="Private note" value={note} onChange={(v) => { setMessage(""); setNote(v); }} max={3000} rows={4} hint="Only you can see this." />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryClass} disabled={!dirty || pending} onClick={() => run(() => saveEnquiry(e.id, status, note), () => setMessage("Saved."))}>{pending ? "Saving…" : "Save"}</button>
          <button type="button" className={`${quietClass} text-red-700!`} disabled={pending} onClick={() => confirm("Delete this enquiry? This cannot be undone.") && run(() => deleteEnquiry(e.id), onClose)}>Delete</button>
          <p role="status" className="text-sm text-burgundy">{message}</p>
        </div>
      </div>
    </div>
  );
}
