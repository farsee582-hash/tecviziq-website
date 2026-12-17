"use client";

import { useEffect } from "react";
import { MARK_PIECES, MARK_VIEWBOX } from "./Logo";

/**
 * One-time logo intro: the three pieces of the Q mark drop into place, then the curtain lifts.
 * The animation is pure CSS (see .intro in globals.css), so it never blocks the page.
 * A tiny inline script in layout.tsx adds `intro-seen` to <html> on repeat visits
 * in the same session, which hides the overlay before first paint.
 */
export function IntroLoader() {
  useEffect(() => {
    try {
      sessionStorage.setItem("tvq-intro", "1");
    } catch {}
  }, []);

  return (
    <div aria-hidden="true" className="intro fixed inset-0 z-[70] flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-6">
        <svg viewBox={MARK_VIEWBOX} className="h-24 w-auto text-burgundy" fill="currentColor">
          {MARK_PIECES.map((d, i) => (
            <path key={d} d={d} className={`intro-piece intro-piece-${i + 1}`} />
          ))}
        </svg>
        <span className="intro-word font-display text-sm uppercase tracking-[0.5em] text-burgundy">Tecviziq</span>
      </div>
    </div>
  );
}

/** Runs before paint: skips the intro for repeat visits and reduced-motion users. */
export const introSkipScript = `try{if(sessionStorage.getItem('tvq-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}`;
