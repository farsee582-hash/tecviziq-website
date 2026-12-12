"use client";

import { useEffect, useState } from "react";

/** Cycling "Analyzing…/Deploying…" style status line, typed out letter by letter. */
export function StatusTicker({ items, className = "" }: { items: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [chars, setChars] = useState(0);
  const word = items[index % items.length];

  useEffect(() => {
    if (chars < word.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 45);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setChars(0);
      setIndex((i) => i + 1);
    }, 1800);
    return () => clearTimeout(t);
  }, [chars, word]);

  return (
    <span className={`font-mono text-xs uppercase tracking-[0.2em] text-bronze ${className}`} aria-live="off">
      <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-2px] rounded-full bg-peach shadow-[0_0_10px_var(--color-peach)]" />
      {word.slice(0, chars)}
      <span className="animate-blink">_</span>
    </span>
  );
}
