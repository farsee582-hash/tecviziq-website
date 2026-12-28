"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { VisionMark } from "./VisionMark";

const loadPanel = () => import("./VisionPanel").then((m) => m.VisionPanel);
const VisionPanel = dynamic(loadPanel, { ssr: false });

export type VisionText = { greeting: string; starters: string[] };

/** The Vision chat bar at the bottom of every page. The chat window is fetched quietly once the page has loaded, so a tap opens it at once. */
export function Vision(text: VisionText) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // If this fails (weak signal), opening the chat simply tries again.
    const later = () => { timer = setTimeout(() => loadPanel().catch(() => {}), 300); };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", later);
    };
  }, []);
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Ask Vision, our AI assistant"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`site-ui ask fixed bottom-4 left-4 z-40 flex h-[3.25rem] w-[calc(100vw-6rem)] items-center gap-3 rounded-full pe-5 ps-2 text-left text-[0.82rem] text-white/80 transition-opacity duration-300 hover:text-white sm:bottom-5 sm:left-1/2 sm:w-[27rem] sm:-translate-x-1/2 ${open ? "pointer-events-none opacity-0" : ""}`}
      >
        <VisionMark className="h-9 w-9 shrink-0" />
        <span className="truncate">Ask about <span className="max-sm:hidden">services, timing or </span>your project</span>
      </button>
      {open && <VisionPanel {...text} onClose={close} />}
    </>
  );
}
