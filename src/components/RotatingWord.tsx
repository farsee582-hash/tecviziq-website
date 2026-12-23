"use client";

import { useEffect, useState } from "react";

/**
 * Swaps the last word of a headline every few seconds with a slide-up.
 * Screen readers hear only the first word, so the heading reads as one sentence.
 */
export function RotatingWord({ words, interval = 2600, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);

  return (
    <span className="relative inline-grid overflow-hidden whitespace-nowrap -mb-[0.22em] align-baseline">
      <span className="sr-only">{words[0]}</span>
      {words.map((w, i) => {
        const state = i === index ? "translate-y-0 opacity-100" : i === (index - 1 + words.length) % words.length ? "-translate-y-full opacity-0" : "translate-y-full opacity-0";
        return (
          <span
            key={w}
            aria-hidden="true"
            className={`col-start-1 row-start-1 pb-[0.22em] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${state} ${className}`}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
}
