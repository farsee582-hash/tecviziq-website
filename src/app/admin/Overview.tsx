"use client";

import type { AdminChat } from "@/lib/chat-types";
import type { SavedContent } from "@/lib/content-schema";
import type { Enquiry } from "@/lib/enquiry-types";
import { services } from "@/lib/site";
import type { Work } from "@/lib/work-types";
import { chatTitle } from "./ChatsPanel";
import { statusName, titleOf, when } from "./EnquiriesPanel";

const month = (iso: string) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Dubai" }).format(new Date(iso));

export function Overview({ enquiries, chats, works, content, now, go, openChat }: { enquiries: Enquiry[]; chats: AdminChat[]; openChat: (id: string) => void; works: Work[]; content: SavedContent; now: string; go: (tab: string) => void }) {
  const thisMonth = enquiries.filter((e) => month(e.createdAt) === month(now)).length;
  const numbers = [
    { label: "New enquiries", value: enquiries.filter((e) => e.status === "new").length, tab: "enquiries" },
    { label: "Enquiries this month", value: thisMonth, tab: "enquiries" },
    { label: "Projects won", value: enquiries.filter((e) => e.status === "won").length, tab: "enquiries" },
    { label: "Published projects", value: works.filter((w) => w.published).length, tab: "projects" },
  ];
  const byService = services.map((s) => ({ title: s.title, count: enquiries.filter((e) => e.services.includes(s.title)).length }));
  const most = Math.max(1, ...byService.map((s) => s.count));
  const items = (id: string) => ((content[id]?.items as unknown[] | undefined) ?? []).length;
  const todo = [
    { done: works.some((w) => w.published), text: "Publish your first project", tab: "projects" },
    { done: Boolean(content.about?.portrait), text: "Add your portrait", tab: "about" },
    { done: Boolean(content.home?.video), text: "Add a showreel to the home page", tab: "home" },
    { done: Boolean(content.home), text: "Check the numbers on the home page and save them", tab: "home" },
    { done: Boolean(content.about), text: "Read your story on the About page and save it", tab: "about" },
    { done: items("reviews") > 0, text: "Add a client review", tab: "reviews" },
    { done: items("logos") > 0, text: "Add client logos", tab: "logos" },
    { done: Boolean(content.privacy), text: "Read the privacy policy and save it", tab: "privacy" },
  ];
  const left = todo.filter((t) => !t.done);

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-medium text-fg">Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {numbers.map((n) => (
          <button key={n.label} type="button" onClick={() => go(n.tab)} className="rounded-2xl border border-line bg-bg p-5 text-left transition-colors hover:border-bronze">
            <span className="block text-3xl font-medium tabular-nums text-fg">{n.value}</span>
            <span className="mt-1 block text-sm text-muted">{n.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
          <h2 className="text-lg font-medium text-fg">Latest enquiries</h2>
          {enquiries.length === 0 ? <p className="mt-3 text-sm text-muted">None yet. They will appear here when someone sends the contact form.</p> : (
            <ul className="mt-3 divide-y divide-line">
              {enquiries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                  <span className="min-w-0"><span className="block truncate font-medium text-fg">{titleOf(e)}</span><span className="text-muted">{when(e.createdAt)}</span></span>
                  <span className={e.status === "new" ? "font-semibold text-burgundy" : "text-muted"}>{statusName[e.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
          <h2 className="text-lg font-medium text-fg">What people ask for</h2>
          <ul className="mt-4 space-y-4">
            {byService.map((s) => (
              <li key={s.title} className="text-sm">
                <span className="flex justify-between gap-4 text-fg"><span>{s.title}</span><span className="tabular-nums">{s.count}</span></span>
                <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-bronze" style={{ width: `${(s.count / most) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-bg p-5 sm:p-6 xl:col-span-2">
          <h2 className="text-lg font-medium text-fg">Latest chats with Vision</h2>
          {chats.length === 0 ? <p className="mt-3 text-sm text-muted">None yet. They will appear here when a visitor asks Vision something.</p> : (
            <ul className="mt-3 divide-y divide-line">
              {chats.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => openChat(c.id)} className="flex min-h-12 w-full items-baseline justify-between gap-4 py-3 text-left text-sm hover:text-burgundy">
                    <span className="min-w-0"><span dir="auto" className="block truncate font-medium text-fg">{chatTitle(c, enquiries.find((e) => e.chatId === c.id))}</span><span className="text-muted">{when(c.updatedAt)}</span></span>
                    {c.unread && <span className="font-semibold text-burgundy">Unread</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        {left.length > 0 && (
          <section className="rounded-2xl border border-line bg-bg p-5 sm:p-6 xl:col-span-2">
            <h2 className="text-lg font-medium text-fg">Finish your website</h2>
            <p className="mt-1 text-sm text-muted">{todo.length - left.length} of {todo.length} done</p>
            <ul className="mt-3 divide-y divide-line">
              {left.map((t) => (
                <li key={t.text}><button type="button" onClick={() => go(t.tab)} className="flex min-h-12 w-full items-center justify-between gap-4 text-left text-sm text-fg hover:text-burgundy"><span>{t.text}</span><span aria-hidden="true">→</span></button></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
