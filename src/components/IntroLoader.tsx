"use client";

import { useEffect, useRef } from "react";
import { MARK_PIECES } from "./Logo";

/*
 * Preloader: the Tecviziq "t" builds itself in the centre of the screen, one piece at a time.
 * For each of the three pieces:  its corner points appear → lines join them → it fills solid white.
 *   piece 1   0.20–0.90 s
 *   piece 2   0.72–1.42 s
 *   piece 3   1.24–1.94 s
 *   2.05 s    a light sweeps across the finished t
 * It leaves once the sequence has played (about 3 s) and the page has loaded, and gives up
 * after 5 s on slow connections. Without JavaScript a CSS fallback hides it after 5.5 s.
 * Shown once per browser session; skipped for reduced-motion users (see introSkipScript).
 */

const MIN_MS = 3000;
const MAX_MS = 5000;
const PIECE_START = (i: number) => 200 + i * 520; // ms

// Corner points of each piece, in the mark's own coordinates.
const PIECE_NODES: [number, number][][] = [
  [[325.7, 168.54], [418.38, 168.54], [418.38, 214.88], [325.7, 261.22]],
  [[325.7, 261.22], [418.38, 261.22], [387.25, 323.5], [511.07, 261.22], [511.07, 353.91], [325.7, 446.6]],
  [[325.7, 446.6], [418.38, 446.6], [511.07, 539.28], [511.07, 631.97]],
];

export function IntroLoader() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) return;
    try {
      sessionStorage.setItem("tvq-intro", "1");
    } catch {}

    const start = performance.now();
    let loaded = false;
    const onLoad = () => {
      Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 800))]).then(() => {
        loaded = true;
      });
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    // A plain interval (not requestAnimationFrame) so the exit still happens in a background tab.
    const timer = setInterval(() => {
      const t = performance.now() - start;
      if ((loaded && t >= MIN_MS) || t >= MAX_MS) {
        rootRef.current?.setAttribute("data-done", "");
        clearInterval(timer);
      }
    }, 50);

    return () => {
      clearInterval(timer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="intro fixed inset-0 z-[70] flex items-center justify-center">
      <svg viewBox="300 145 237 510" className="intro-inner h-36 w-auto overflow-visible sm:h-44">
        <defs>
          <clipPath id="pl-clip">
            {MARK_PIECES.map((d) => (
              <path key={d} d={d} />
            ))}
          </clipPath>
          <linearGradient id="pl-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c9c8ff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#c9c8ff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#c9c8ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {MARK_PIECES.map((d, i) => {
          const s = PIECE_START(i);
          return (
            <g key={d}>
              <path d={d} className="pl-fill" fill="#fff" style={{ animationDelay: `${s + 520}ms` }} />
              <path
                d={d}
                pathLength={1}
                className="pl-edge"
                fill="none"
                stroke="#c9c8ff"
                strokeWidth={6}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ animationDelay: `${s + 140}ms, ${s + 680}ms` }}
              />
              {PIECE_NODES[i].map(([x, y], j) => (
                <circle
                  key={j}
                  cx={x}
                  cy={y}
                  r={10}
                  className="pl-node"
                  fill="#e4e3ff"
                  style={{ animationDelay: `${s + j * 25}ms` }}
                />
              ))}
            </g>
          );
        })}

        <g clipPath="url(#pl-clip)">
          <rect className="pl-sweep" x="120" y="100" width="160" height="600" fill="url(#pl-sweep)" />
        </g>
      </svg>
    </div>
  );
}

/** Runs before paint: skips the loader for repeat visits in a session and reduced-motion users. */
export const introSkipScript = `try{if(sessionStorage.getItem('tvq-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}`;
