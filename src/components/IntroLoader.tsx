"use client";

import { useEffect } from "react";

/**
 * One-time logo intro: the mouse-Q draws itself, then the curtain lifts.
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
        <svg viewBox="0 0 24 32" className="h-20 w-16 text-burgundy" fill="none">
          <rect className="intro-draw" pathLength={1} x="2" y="2" width="20" height="26" rx="10" stroke="currentColor" strokeWidth="1.6" />
          <line className="intro-draw intro-draw-2" pathLength={1} x1="12" y1="7" x2="12" y2="12" stroke="#94693f" strokeWidth="1.6" strokeLinecap="round" />
          <path className="intro-draw intro-draw-3" pathLength={1} d="M17 24 L22.5 30.5" stroke="#94693f" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="intro-word font-display text-sm uppercase tracking-[0.5em] text-fg">Tecviziq</span>
      </div>
    </div>
  );
}

/** Runs before paint: skips the intro for repeat visits and reduced-motion users. */
export const introSkipScript = `try{if(sessionStorage.getItem('tvq-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}`;
