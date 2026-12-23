"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { VisionMark } from "./VisionMark";

const VisionPanel = dynamic(() => import("./VisionPanel").then((m) => m.VisionPanel), { ssr: false });

export type VisionText = { greeting: string; starters: string[] };

/** The round Vision button. The chat window itself is only downloaded when it is opened. */
export function Vision(text: VisionText) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Ask Vision, our AI assistant"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full border border-line bg-bg p-1.5 text-fg shadow-[0_14px_40px_-12px_rgb(14_13_51/0.45)] transition-colors duration-300 hover:border-bronze sm:bottom-7 sm:right-7 sm:pr-5"
      >
        <VisionMark className="h-12 w-12" />
        <span className="hidden text-sm font-medium sm:inline">Ask Vision</span>
      </button>
      {open && <VisionPanel {...text} onClose={close} />}
    </>
  );
}
