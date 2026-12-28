"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Buttons";
import { Logo } from "./Logo";
import { useSiteDetails } from "./SiteDetails";

export function Header() {
  const pathname = usePathname();
  const { whatsapp } = useSiteDetails();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="site-ui">
      {/* Beside the header, not inside it: glass inside glass cannot blur the page behind. */}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        inert={!open}
        onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        className={`glass-panel fixed inset-0 z-[49] flex flex-col justify-center gap-5 px-7 pb-10 pt-24 transition-opacity duration-300 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="text-5xl font-light tracking-tight text-white">{item.label}</Link>
        ))}
        <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-white py-4 text-sm font-medium text-bg">
          <WhatsAppIcon /> Start a project on WhatsApp
        </a>
      </nav>

      <header className="glass-dark fixed inset-x-3 top-3 z-50 mx-auto flex h-16 max-w-[1360px] items-center justify-between rounded-2xl pe-2.5 ps-4 sm:inset-x-6 sm:ps-6">
        <Logo />
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-1 md:flex">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 text-[13px] transition-colors ${active ? "bg-white/12 text-white" : "text-white/70 hover:text-white"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/contact" className="hidden rounded-xl bg-white px-5 py-3 text-[13px] font-medium text-bg transition-colors hover:bg-[#c9c8ff] md:block">Start a project</Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="relative h-11 w-11 rounded-xl bg-white/10 md:hidden">
          <span className={`absolute left-3 right-3 h-px bg-white transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-[18px]"}`} />
          <span className={`absolute left-3 right-3 h-px bg-white transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "top-[26px]"}`} />
        </button>
      </header>
    </div>
  );
}
