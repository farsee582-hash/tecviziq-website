"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { sections, sectionValue, type SavedContent } from "@/lib/content-schema";
import type { AdminChat } from "@/lib/chat-types";
import type { Enquiry } from "@/lib/enquiry-types";
import type { WorksData } from "@/lib/work-types";
import { getBackup, signOut } from "./actions";
import { ChatsPanel } from "./ChatsPanel";
import { ContentPanel } from "./ContentPanel";
import { EnquiriesPanel, download } from "./EnquiriesPanel";
import { Overview } from "./Overview";
import { ProjectsPanel } from "./ProjectsPanel";
import { quietClass } from "./ui";

type Props = { data: WorksData; content: SavedContent; enquiries: Enquiry[]; chats: AdminChat[]; now: string; cloud: boolean; storage: boolean; enquiriesReady: boolean };

const menu = [
  { group: "", items: [{ id: "overview", title: "Overview" }, { id: "enquiries", title: "Enquiries" }, { id: "chats", title: "Chats" }, { id: "projects", title: "Projects" }] },
  ...(["Pages", "Trust", "Settings"] as const).map((group) => ({ group, items: sections.filter((s) => s.group === group).map(({ id, title }) => ({ id, title })) })),
];
menu.at(-1)!.items.push({ id: "backup", title: "Backup" });
const known = new Set(menu.flatMap((g) => g.items.map((i) => i.id)));

export function AdminApp({ data, content, enquiries, chats, now, cloud, storage, enquiriesReady }: Props) {
  const [tab, setTab] = useState("overview");
  const [visit, setVisit] = useState(0); // pressing a menu item always opens a fresh screen
  const [menuOpen, setMenuOpen] = useState(false);
  const [pending, start] = useTransition();
  const dirty = useRef(false);
  const setDirty = useCallback((d: boolean) => { dirty.current = d; }, []);
  const [chatId, setChatId] = useState<string | null>(null);
  const [enquiryId, setEnquiryId] = useState<string | null>(null);
  const fresh: Record<string, number> = { enquiries: enquiries.filter((e) => e.status === "new").length, chats: chats.filter((c) => c.unread).length };

  // Keep the open screen when the page is reloaded.
  useEffect(() => {
    const id = location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (known.has(id)) setTab(id);
    const warn = (e: BeforeUnloadEvent) => dirty.current && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const go = (id: string, open: { chat?: string; enquiry?: string } = {}) => {
    if (dirty.current && !confirm("Leave without saving your changes?")) return;
    setChatId(open.chat ?? null);
    setEnquiryId(open.enquiry ?? null);
    dirty.current = false;
    setTab(id);
    setVisit((v) => v + 1);
    setMenuOpen(false);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo(0, 0);
  };

  const section = sections.find((s) => s.id === tab);
  const key = `${tab}-${visit}`;

  return (
    <div className="lg:pl-64">
      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-line bg-bg px-5 py-2 lg:hidden">
        <span className="font-medium text-fg">Tecviziq admin</span>
        <button type="button" aria-expanded={menuOpen} aria-controls="admin-menu" onClick={() => setMenuOpen((o) => !o)} className={quietClass}>{menuOpen ? "Close" : "Menu"}</button>
      </div>
      <nav id="admin-menu" aria-label="Admin" className={`${menuOpen ? "block" : "hidden"} border-b border-line bg-bg px-3 py-5 lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r`}>
        <p className="hidden px-3 pb-3 font-display text-base font-medium text-fg lg:block">Tecviziq admin</p>
        {menu.map((g) => (
          <div key={g.group} className="mb-4">
            {g.group && <h2 className="px-3 pb-1 text-sm text-muted">{g.group}</h2>}
            <ul>
              {g.items.map((i) => (
                <li key={i.id}>
                  <button type="button" aria-current={tab === i.id ? "page" : undefined} onClick={() => go(i.id)} className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm ${tab === i.id ? "bg-surface-2 font-medium text-fg" : "text-cream hover:bg-surface"}`}>
                    {i.title}
                    {fresh[i.id] > 0 && <span className="rounded-full bg-burgundy px-2 py-0.5 text-xs font-medium tabular-nums text-bg" aria-label={`${fresh[i.id]} new`}>{fresh[i.id]}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-2 border-t border-line px-3 pt-4 *:px-0! *:text-center">
          <a href="/" target="_blank" rel="noopener" className={quietClass}>View site</a>
          <button type="button" className={quietClass} disabled={pending} onClick={() => (!dirty.current || confirm("Leave without saving your changes?")) && start(() => signOut())}>Sign out</button>
        </div>
      </nav>

      <div className="px-5 py-8 lg:px-10 lg:py-10">
        {!storage && <p role="alert" className="mb-6 max-w-3xl rounded-xl border border-line bg-bg p-4 text-sm text-fg">Storage is not connected, so nothing can be saved here yet. Connect a Vercel Blob store to this project, then redeploy.</p>}
        {tab === "overview" && <Overview enquiries={enquiries} chats={chats} openChat={(chat) => go("chats", { chat })} works={data.works} content={content} now={now} go={go} />}
        {tab === "enquiries" && <EnquiriesPanel key={key} enquiries={enquiries} ready={enquiriesReady} setDirty={setDirty} openId={enquiryId} setOpenId={setEnquiryId} hasChat={(id) => chats.some((c) => c.id === id)} openChat={(chat) => go("chats", { chat })} />}
        {tab === "chats" && <ChatsPanel key={key} chats={chats} enquiries={enquiries} ready={enquiriesReady} visionOn={content.vision?.on !== false} openId={chatId} setOpenId={setChatId} go={go} openEnquiry={(enquiry) => go("enquiries", { enquiry })} />}
        {tab === "projects" && <ProjectsPanel key={key} works={data.works} showConcepts={data.showConcepts} cloud={cloud} storage={storage} setDirty={setDirty} />}
        {section && <ContentPanel key={key} section={section} value={sectionValue(section.id, content)} cloud={cloud} storage={storage} setDirty={setDirty} />}
        {tab === "backup" && <Backup />}
      </div>
    </div>
  );
}

function Backup() {
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-medium text-fg">Backup</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">Download all project text and page text in one file. Photos and videos are listed as links, not included. Download enquiries and chats from their own screens.</p>
      <button
        type="button"
        className={`${quietClass} mt-5`}
        disabled={pending}
        onClick={() => start(async () => {
          try {
            const b = await getBackup();
            if (b) download(`tecviziq-backup-${b.savedAt.slice(0, 10)}.json`, JSON.stringify(b, null, 2), "application/json");
            setMessage(b ? "Downloaded." : "You were signed out. Reload the page and sign in again.");
          } catch {
            setMessage("Could not download. Try again.");
          }
        })}
      >
        {pending ? "Preparing…" : "Download backup"}
      </button>
      <p role="status" className="mt-3 text-sm text-burgundy">{message}</p>
    </div>
  );
}
