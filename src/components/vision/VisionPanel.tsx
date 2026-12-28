"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_MESSAGE, type ChatEvent } from "@/lib/chat-types";
import { sendEnquiry } from "@/lib/send-enquiry";
import { whatsappLink } from "@/lib/site";
import { isLang, langOf, LANGS, ui, type Lang } from "@/lib/vision-lang";
import { trackLead } from "@/lib/track";
import { WhatsAppIcon } from "../Buttons";
import { useSiteDetails } from "../SiteDetails";
import { ChatText } from "./ChatText";
import type { VisionText } from "./Vision";
import { VisionMark } from "./VisionMark";

type Item = { role: "visitor" | "vision" | "error"; text: string; suggestions?: string[]; contact?: boolean };
type Saved = { id: string; items: Item[]; sentTo: string; lang: Lang };

// Kept for this browser tab only, so the chat survives moving between pages.
const KEY = "tvq-vision";
const empty: Saved = { id: "", items: [], sentTo: "", lang: "en" };
function load(): Saved {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return v && Array.isArray(v.items) && isLang(v.lang) ? { ...empty, ...v } : empty;
  } catch {
    return empty;
  }
}

const iconButton = "flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white";

export function VisionPanel({ greeting, starters, onClose }: VisionText & { onClose: (refocus?: boolean) => void }) {
  const page = usePathname();
  const { whatsapp } = useSiteDetails();
  const [chat, setChat] = useState(load);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(false); // opened with "Talk to the team"
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const stick = useRef(true); // keep showing the newest text unless the visitor scrolled up
  const request = useRef<AbortController>(null);
  const { items, lang } = chat;
  const t = ui[lang];
  const last = items.at(-1);
  const showForm = !busy && !chat.sentTo && (form || Boolean(last?.contact));

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(chat));
    } catch {}
  }, [chat]);

  useEffect(() => {
    const el = log.current;
    if (!el || !stick.current) return;
    // The contact form is tall, so show its start and the end of the answer above it.
    const card = showForm ? el.querySelector("form") : null;
    el.scrollTo({ top: card ? card.offsetTop - el.offsetTop - 110 : el.scrollHeight });
  }, [items, busy, showForm, chat.sentTo]);

  useEffect(() => {
    if (matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // On phones the chat fills the screen, so the page behind it should not scroll.
    const phone = matchMedia("(max-width: 639px)").matches;
    if (phone) document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      if (phone) document.documentElement.style.overflow = "";
    };
  }, [onClose]);

  // On phones, following a link should show the page that was asked for.
  const onNavigate = () => matchMedia("(max-width: 639px)").matches && onClose(false);

  const ask = async (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    setDraft("");
    if (input.current) input.current.style.height = "";
    setForm(false);
    setBusy(true);
    stick.current = true;
    const before: Item[] = [...items.filter((i) => i.role !== "error"), { role: "visitor", text: message }];
    const spoken = langOf(message) ?? lang; // the window follows the language they type
    const show = (extra: Item[], id?: string) => setChat((c) => ({ ...c, lang: spoken, id: id ?? c.id, items: [...before, ...extra] }));
    show([]);

    const control = new AbortController();
    request.current = control;
    let answer = "";
    let finished = false;
    const onEvent = (e: ChatEvent) => {
      if (control.signal.aborted) return;
      if (e.type === "start") show(answer ? [{ role: "vision", text: answer }] : [], e.id);
      else if (e.type === "text") show([{ role: "vision", text: (answer += e.text) }]);
      else {
        finished = true;
        if (e.type === "done") show([{ role: "vision", text: answer.trim(), suggestions: e.suggestions, contact: e.contact }]);
        else show([{ role: "error", text: spoken === "en" ? e.error : ui[spoken].noAnswer }]);
      }
    };
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: chat.id || undefined, message, page }),
        signal: control.signal,
      });
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        const lines = (buffer + (value ?? "")).split("\n");
        buffer = done ? "" : lines.pop()!;
        for (const line of lines) if (line.trim()) onEvent(JSON.parse(line));
        if (done) break;
      }
      if (!finished) throw new Error("cut off");
    } catch {
      if (!control.signal.aborted && !finished) show([...(answer ? [{ role: "vision" as const, text: answer }] : []), { role: "error", text: ui[spoken].noAnswer }]);
    }
    if (request.current === control) setBusy(false);
  };

  const restart = () => {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setForm(false);
    setChat({ ...empty, lang });
    input.current?.focus();
  };

  const suggestions = busy ? [] : items.length === 0 ? (lang === "en" ? starters : t.starters) : last?.role === "vision" ? last.suggestions ?? [] : [];

  return (
    <section
      role="dialog"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      aria-label="Chat with Vision"
      className="fixed inset-0 z-[62] flex h-dvh animate-step flex-col overflow-hidden glass-panel site-ui sm:inset-auto sm:bottom-7 sm:right-7 sm:h-[min(680px,calc(100dvh-3.5rem))] sm:w-[410px] sm:rounded-3xl sm:border sm:border-white/20 sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)]"
    >
      <header className="flex items-center gap-3 border-b border-line bg-white/5 py-3 pe-2 ps-4 text-white">
        <VisionMark className="h-10 w-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-medium leading-tight">Vision</h2>
          <p className="text-xs text-white/75">{t.subtitle}</p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={restart} aria-label="Start a new chat" title="New chat" className={iconButton}>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16.5 10a6.5 6.5 0 1 1-2-4.7M16.5 2.8v3.4h-3.4" /></svg>
          </button>
        )}
        <button type="button" onClick={() => onClose()} aria-label="Close chat" title="Close" className={iconButton}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
        </button>
      </header>

      <div
        ref={log}
        tabIndex={0}
        role="log"
        aria-label="Conversation"
        aria-busy={busy}
        onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}
        className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5 text-[15px] leading-relaxed text-cream"
      >
        {items.length === 0 && (
          <div role="group" aria-label="Language" dir="ltr" className="flex flex-wrap gap-x-1">
            {(Object.keys(LANGS) as Lang[]).map((l) => (
              <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setChat((c) => ({ ...c, lang: l }))} className={`min-h-10 rounded-full px-3 text-sm ${lang === l ? "bg-surface-2 font-medium text-fg" : "text-muted hover:text-fg"}`}>{LANGS[l]}</button>
            ))}
          </div>
        )}
        <Bubble><ChatText text={lang === "en" ? greeting : t.greeting} /></Bubble>
        {items.map((m, i) =>
          m.role === "visitor" ? (
            <div key={i} className="flex justify-end"><p dir="auto" className="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-ee-md bg-burgundy px-4 py-2.5 text-white"><span className="sr-only">You: </span>{m.text}</p></div>
          ) : m.role === "error" ? (
            <p key={i} role="alert" className="rounded-2xl border border-red-400/40 px-4 py-2.5 text-sm text-red-300">{m.text}</p>
          ) : (
            <Bubble key={i}><ChatText text={m.text} onNavigate={onNavigate} /></Bubble>
          ),
        )}
        {busy && last?.role === "visitor" && (
          <Bubble>
            <span className="sr-only">Vision is writing</span>
            <span aria-hidden="true" className="flex h-6 items-center gap-1.5">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-pulse rounded-full bg-bronze" style={{ animationDelay: `${d * 180}ms` }} />)}</span>
          </Bubble>
        )}

        {showForm && <ContactCard t={t} chatId={chat.id} items={items} onSent={(name) => setChat((c) => ({ ...c, sentTo: name }))} />}
        {chat.sentTo && !busy && <p role="status" className="rounded-2xl border border-line bg-white/8 px-4 py-3 text-fg">{t.thanks(chat.sentTo)}</p>}

        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {suggestions.map((s) => (
              <button key={s} type="button" dir="auto" onClick={() => ask(s)} className="min-h-10 rounded-2xl border border-white/20 bg-white/8 px-4 py-1.5 text-start text-sm text-white transition-colors hover:border-bronze hover:bg-white/15">{s}</button>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-line px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <form
          onSubmit={(e) => { e.preventDefault(); ask(draft); }}
          className="flex items-end gap-2 rounded-3xl border border-white/20 bg-white/8 py-1 pe-1 ps-4 focus-within:border-bronze focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-bronze"
        >
          <textarea
            ref={input}
            rows={1}
            dir={draft ? "auto" : undefined}
            value={draft}
            maxLength={MAX_MESSAGE}
            aria-label="Your message"
            placeholder={t.placeholder}
            enterKeyHint="send"
            onChange={(e) => {
              setDraft(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              ask(draft);
            }}
            className="max-h-[120px] min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 text-fg placeholder:text-muted focus:outline-none"
          />
          <button type="submit" aria-label="Send" disabled={busy || !draft.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy text-white transition-colors hover:bg-burgundy-bright disabled:bg-surface-2 disabled:text-muted">
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" /></svg>
          </button>
        </form>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 px-1 text-sm">
          <button type="button" disabled={busy || Boolean(chat.sentTo)} onClick={() => { stick.current = true; setForm(true); }} className="min-h-10 font-medium text-bronze hover:underline disabled:opacity-50">{t.team}</button>
          <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" onClick={() => trackLead("vision_whatsapp")} className="inline-flex min-h-10 items-center gap-1.5 font-medium text-bronze hover:underline"><WhatsAppIcon /> WhatsApp</a>
        </div>
        <p className="px-1 text-xs text-muted">{t.note} <Link href="/privacy" onClick={onNavigate} className="underline underline-offset-2 hover:text-fg">{t.privacy}</Link></p>
      </div>
    </section>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return <div className="w-fit max-w-[92%] rounded-2xl rounded-es-md bg-white/8 px-4 py-2.5">{children}</div>;
}

const field = "mt-1 block w-full rounded-xl border border-white/20 bg-white/8 px-3 py-2.5 text-base text-fg focus:border-bronze focus:outline-2 focus:outline-offset-1 focus:outline-bronze";

/** Name plus an email or phone number. It arrives under Enquiries in the admin panel, linked to this chat. */
function ContactCard({ t, chatId, items, onSent }: { t: (typeof ui)[Lang]; chatId: string; items: Item[]; onSent: (name: string) => void }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    if (!value("email") && !value("phone")) return setError(t.needContact);
    setError("");
    setSending(true);
    const asked = items.filter((i) => i.role === "visitor").map((i) => i.text).slice(-3);
    const r = await sendEnquiry({
      source: "chat",
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      message: value("note") || (asked.length ? `Asked Vision: ${asked.join(" / ")}` : "Asked to be contacted from the Vision chat."),
      website: value("website"),
      chatId: chatId || undefined,
    }).catch(() => ({ ok: false, error: undefined }));
    setSending(false);
    if (!r.ok) return setError(t === ui.en && r.error ? r.error : t.notSaved);
    trackLead("vision_chat");
    onSent(value("name"));
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-white/5 p-4 text-sm font-medium text-fg">
      <p className="text-base">{t.formTitle}</p>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="block">{t.name}<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
      <label className="block">{t.email}<input name="email" type="email" maxLength={200} autoComplete="email" className={field} /></label>
      <label className="block">{t.phone}<input name="phone" type="tel" dir="auto" maxLength={40} autoComplete="tel" className={field} /></label>
      <label className="block">{t.more}<textarea name="note" rows={2} maxLength={2000} className={`${field} resize-none`} /></label>
      {error && <p role="alert" className="font-normal text-red-300">{error}</p>}
      <button type="submit" disabled={sending} className="min-h-11 w-full rounded-full bg-burgundy px-5 text-white transition-colors hover:bg-burgundy-bright disabled:opacity-60">{sending ? t.sending : t.send}</button>
    </form>
  );
}
