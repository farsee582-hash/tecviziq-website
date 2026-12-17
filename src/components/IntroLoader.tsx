"use client";

import { useEffect, useRef } from "react";
import { MARK_PIECES } from "./Logo";

/*
 * "Digital Connection" preloader.
 *   0–300 ms     nodes appear at the corners of the Q mark
 *   300–800 ms   lines connect them, then the mark fills in
 *   800–1300 ms  wordmark + tagline appear, a light sweeps across
 *   then         progress line finishes when the page has loaded, and the loader fades out
 *
 * It never adds a fixed wait: it leaves as soon as the page is loaded and the
 * sequence has played (about 1.5 s), and gives up after 3.5 s on slow connections.
 * Without JavaScript a CSS fallback hides it after 4 s.
 * Shown once per browser session; skipped for reduced-motion users (see introSkipScript).
 */

const MIN_MS = 1500;
const MAX_MS = 3500;

// Corner points of the three mark pieces, in the mark's own coordinates.
const NODES: [number, number][] = [
  [325.7, 168.54], [418.38, 168.54], [418.38, 214.88],
  [325.7, 261.22], [418.38, 261.22], [387.25, 323.5], [511.07, 261.22], [511.07, 353.91],
  [325.7, 446.6], [418.38, 446.6], [511.07, 539.28], [511.07, 631.97],
];

export function IntroLoader() {
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("intro-seen")) return;
    try {
      sessionStorage.setItem("tvq-intro", "1");
    } catch {}

    const start = performance.now();
    let loaded = false;
    let shown = 0;
    let finishedAt = 0;

    const onLoad = () => {
      Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 800))]).then(() => {
        loaded = true;
      });
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    // A plain interval (not requestAnimationFrame) so the exit still happens in a background tab.
    const timer = setInterval(() => {
      const now = performance.now();
      const t = now - start;
      const done = (loaded && t >= MIN_MS) || t >= MAX_MS;
      // Creep towards 90% while loading, then run to 100% once ready.
      const target = done ? 100 : Math.min(90, (t / MIN_MS) * 80);
      shown += (target - shown) * (done ? 0.3 : 0.1);
      if (done && shown > 99.5) shown = 100;
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(shown)}%`;

      if (shown === 100) {
        if (!finishedAt) finishedAt = now;
        if (now - finishedAt > 180) {
          rootRef.current?.setAttribute("data-done", "");
          clearInterval(timer);
        }
      }
    }, 30);

    return () => {
      clearInterval(timer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="intro fixed inset-0 z-[70] flex items-center justify-center">
      <div className="intro-inner flex w-[min(82vw,460px)] flex-col items-stretch">
        <svg viewBox="138 306 586 176" className="w-full overflow-visible" style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}>
          <defs>
            <clipPath id="pl-clip">
              <g transform="translate(144.88 313.65) scale(0.3494) translate(-325.7 -168.54)">
                {MARK_PIECES.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <text x="262.64" y="419.96" fontSize="120.88" fontWeight="600" letterSpacing="-2.42">tecviziq</text>
            </clipPath>
            <linearGradient id="pl-sweep" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#c9c8ff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g transform="translate(144.88 313.65) scale(0.3494) translate(-325.7 -168.54)">
            {MARK_PIECES.map((d) => (
              <path key={`f${d}`} d={d} className="pl-fill" fill="#fff" />
            ))}
            {MARK_PIECES.map((d, i) => (
              <path
                key={`e${d}`}
                d={d}
                pathLength={1}
                className="pl-edge"
                fill="none"
                stroke="#c9c8ff"
                strokeWidth={9}
                strokeLinejoin="round"
                style={{ animationDelay: `${300 + i * 110}ms, 1000ms` }}
              />
            ))}
            {NODES.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={14} className="pl-node" fill="#c9c8ff" style={{ animationDelay: `${(i % 6) * 45}ms` }} />
            ))}
          </g>

          <g className="pl-word" fill="#fff">
            <text x="262.64" y="419.96" fontSize="120.88" fontWeight="600" letterSpacing="-2.42">tecviziq</text>
            <text x="293.89" y="452.76" fontSize="20.66" letterSpacing="1.03" fillOpacity="0.75">
              Technology . Vision . Intelligence.
            </text>
          </g>

          <g clipPath="url(#pl-clip)">
            <rect className="pl-sweep" x="0" y="300" width="160" height="200" fill="url(#pl-sweep)" />
          </g>
        </svg>

        <div className="pl-status mt-10 font-mono text-[10px] uppercase tracking-[0.3em] text-white/70">
          <div className="flex items-baseline justify-between">
            <span>Initializing experience</span>
            <span ref={pctRef} className="tabular-nums text-white">0%</span>
          </div>
          <div className="mt-3 h-px w-full bg-white/15">
            <span ref={barRef} className="block h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#8583ea] to-white" />
          </div>
          <p className="mt-6 text-center tracking-[0.35em] text-white/45">Building something smarter.</p>
        </div>
      </div>
    </div>
  );
}

/** Runs before paint: skips the loader for repeat visits in a session and reduced-motion users. */
export const introSkipScript = `try{if(sessionStorage.getItem('tvq-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}`;
