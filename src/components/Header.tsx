"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";
import { useSiteDetails } from "./SiteDetails";

export function Header() {
  const pathname = usePathname();
  const { whatsapp } = useSiteDetails();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? "border-b border-line bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                  active ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {item.label}
                {active && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-bronze" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <a
            href={whatsappLink(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-bronze/50 bg-bg px-5 py-2.5 text-sm text-fg transition-colors hover:border-fg hover:bg-fg hover:text-bg"
          >
            Start a project
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="relative h-10 w-10 md:hidden"
        >
          <span className={`absolute left-2 right-2 h-px bg-fg transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-[15px]"}`} />
          <span className={`absolute left-2 right-2 h-px bg-fg transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "top-[24px]"}`} />
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`overflow-hidden transition-[max-height] duration-500 md:hidden ${open ? "max-h-[80vh]" : "max-h-0"}`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-5 pb-8 pt-2" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          {nav.map((item, i) => (
            <Link key={item.href} href={item.href} className="flex items-baseline gap-4 border-b border-line py-4 font-display text-2xl text-fg">
              <span className="font-mono text-xs text-bronze">0{i + 1}</span>
              {item.label}
            </Link>
          ))}
          <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-6 rounded-full bg-fg py-3.5 text-center text-sm font-medium text-bg">
            Start a project on WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}
