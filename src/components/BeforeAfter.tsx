"use client";

import { useState } from "react";

/**
 * Drag (or use arrow keys) to compare a raw shot with the finished image.
 * Shown on a case study when the project has `beforeAfter` set in site.ts.
 */
export function BeforeAfter({ before, after, caption }: { before: string; after: string; caption?: string }) {
  const [pos, setPos] = useState(50);

  return (
    <figure>
      <div className="relative aspect-[16/10] select-none overflow-hidden rounded-3xl border border-line bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after} alt="After" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before} alt="Before" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        </div>

        <span className="absolute left-4 top-4 rounded-full bg-bg/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-fg backdrop-blur">Before</span>
        <span className="absolute right-4 top-4 rounded-full bg-fg/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-bg backdrop-blur">After</span>

        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-bg shadow-[0_0_0_1px_rgb(42_12_17/0.15)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bronze bg-bg text-bronze shadow-lg">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare before and after"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      {caption && <figcaption className="mt-4 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}
