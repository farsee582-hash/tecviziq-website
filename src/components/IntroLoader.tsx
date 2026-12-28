"use client";

import { useEffect, useRef } from "react";
import { MARK_PIECES } from "./Logo";

/*
 * Preloader.
 * 1. The "t" builds itself in the centre, one piece at a time
 *    (corner points appear → lines join them → it fills solid white):
 *      piece 1   0.20–0.90 s
 *      piece 2   0.72–1.42 s
 *      piece 3   1.24–1.94 s
 * 2. Only after the t is complete:
 *      2.10–2.80 s   the t slides left to its place in the logo; the progress line fades in
 *      2.95–4.30 s   "tecviziq" writes in, letter by letter
 *      4.30–4.90 s   the tagline appears
 *      4.60–5.50 s   a light sweeps across the logo
 *    then the progress line finishes once the page has loaded.
 * 3. The way into the site: everything but the t fades, the t becomes a window onto the page
 *    behind it, and the camera flies through that window (see flyThrough).
 * It leaves after about 5.8 s (once the page has loaded) and gives up after 7.5 s on slow
 * connections. Without JavaScript a CSS fallback hides it after 8 s.
 * On phones the same animation plays at double speed, so visitors reach the site sooner.
 * Shown once per browser session; skipped for reduced-motion users (see introSkipScript).
 */

const MIN_MS = 5800;
const MAX_MS = 7500;
const PIECE_START = (i: number) => 200 + i * 520; // ms
const LETTERS_START = 2950; // ms
const MARK_TRANSFORM = "translate(144.88 313.65) scale(0.3494) translate(-325.7 -168.54)";

// Corner points of each piece, in the mark's own coordinates.
const PIECE_NODES: [number, number][][] = [
  [[325.7, 168.54], [418.38, 168.54], [418.38, 214.88], [325.7, 261.22]],
  [[325.7, 261.22], [418.38, 261.22], [387.25, 323.5], [511.07, 261.22], [511.07, 353.91], [325.7, 446.6]],
  [[325.7, 446.6], [418.38, 446.6], [511.07, 539.28], [511.07, 631.97]],
];

// The widest part of the t: the camera flies through this point, which has FOCUS_ROOM clear on every side.
const FOCUS = [420, 353];
const FOCUS_ROOM = 38;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Opens the t in the dark sheet and scales it, frame by frame, until it is larger than the screen. */
function flyThrough(root: HTMLElement, ms: number) {
  const mark = root.querySelector<SVGGElement>("[data-mark]");
  const sheet = root.querySelector<SVGSVGElement>("[data-sheet]");
  const from = mark?.getScreenCTM();
  if (!mark || !sheet || !from) return () => {};
  const hole = sheet.querySelector("g")!, white = sheet.querySelector<SVGElement>("[data-white]")!, edge = sheet.querySelector<SVGElement>("[data-edge]")!;
  const x0 = from.a * FOCUS[0] + from.e, y0 = from.d * FOCUS[1] + from.f;
  const x1 = innerWidth / 2, y1 = innerHeight / 2;
  const grow = Math.hypot(x1, y1) / FOCUS_ROOM / from.a;
  const start = performance.now();
  let raf = 0;
  const draw = () => {
    const k = clamp((performance.now() - start) / ms);
    const move = smooth(clamp(k / 0.5)), zoom = k ** 1.9;
    hole.setAttribute("transform", `translate(${x0 + (x1 - x0) * move} ${y0 + (y1 - y0) * move}) rotate(${zoom * -16}) scale(${from.a * grow ** zoom}) translate(${-FOCUS[0]} ${-FOCUS[1]})`);
    white.style.opacity = String(1 - smooth(clamp((k - 0.2) / 0.36)));
    edge.style.opacity = String(smooth(clamp((k - 0.14) / 0.2)) * (1 - smooth(clamp((k - 0.68) / 0.28))));
    if (k < 1) raf = requestAnimationFrame(draw);
  };
  draw();
  return () => cancelAnimationFrame(raf);
}

export function IntroLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) return;
    try {
      sessionStorage.setItem("tvq-intro", "1");
    } catch {}

    // Phones: same animation, twice as fast, counting the part that already played before this code ran.
    const animations = () => rootRef.current?.getAnimations({ subtree: true }) ?? [];
    const phone = matchMedia("(max-width: 639px)").matches;
    const speed = phone ? 2 : 1;
    let played = 0;
    if (phone) {
      for (const a of animations()) {
        played = Math.max(played, Number(a.currentTime) || 0);
        a.playbackRate = speed;
      }
    }

    const start = performance.now();
    let loaded = false;
    let shown = 0;
    let finishedAt = 0;
    let stopFlight = () => {};

    // The film waits at its first frame, so it is ready and moving when the visitor flies in.
    const film = document.querySelector<HTMLVideoElement>("[data-hero]");
    film?.pause();

    const onLoad = () => {
      Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 800))]).then(() => {
        loaded = true;
      });
    };
    // Only what the first screen needs: not the pictures further down the page.
    onLoad();

    // A plain interval (not requestAnimationFrame) so the exit still happens in a background tab.
    const timer = setInterval(() => {
      const now = performance.now();
      const t = played + (now - start) * speed;
      const done = (loaded && (!film || film.readyState >= 3) && t >= MIN_MS) || t >= MAX_MS;
      // Climb evenly with the animation (holding at 95% if the page is still loading), then finish.
      const target = done ? 100 : Math.min(95, (t / MIN_MS) * 100);
      shown += (target - shown) * (done ? 0.3 : 0.25);
      if (done && shown > 99.5) shown = 100;
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(shown)}%`;

      if (shown === 100) {
        if (!finishedAt) finishedAt = now;
        if (now - finishedAt > 180 / speed) {
          if (film) {
            film.currentTime = 0;
            film.play().catch(() => {});
          }
          // Measured before the page reacts, so the window starts exactly where the t is.
          if (rootRef.current) stopFlight = flyThrough(rootRef.current, phone ? 1300 : 1900);
          rootRef.current?.setAttribute("data-done", "");
          clearInterval(timer);
        }
      }
    }, 30);

    return () => {
      clearInterval(timer);
      stopFlight();
      film?.play().catch(() => {});
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="intro fixed inset-0 z-[70] flex items-center justify-center">
      {/* The dark sheet with a t-shaped window in it, used on the way into the site. */}
      <svg data-sheet className="intro-sheet">
        <g>
          <path fillRule="evenodd" fill="#07070c" d={`M-90000 -90000H90000V90000H-90000Z${MARK_PIECES.join("")}`} />
          <path data-white fill="#fff" d={MARK_PIECES.join("")} />
          <path data-edge fill="none" stroke="#a19eff" strokeWidth={2.5} vectorEffect="non-scaling-stroke" d={MARK_PIECES.join("")} />
        </g>
      </svg>
      {/* Glass gradient background: soft colour blobs, a frosted glass sheet, and fine grain. */}
      <span className="intro-blobs" />
      <span className="intro-glass" />
      <span className="intro-noise" />
      <div className="intro-inner relative flex w-[min(86vw,560px)] flex-col items-stretch">
        <svg viewBox="138 306 586 176" className="w-full overflow-visible" style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}>
          <defs>
            <clipPath id="pl-clip">
              <g transform={MARK_TRANSFORM}>
                {MARK_PIECES.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <text x="262.64" y="419.96" fontSize="120.88" fontWeight="600" letterSpacing="-2.42">tecviziq</text>
            </clipPath>
            <linearGradient id="pl-sweep" x1="0" x2="1">
              <stop offset="0" stopColor="#c9c8ff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#c9c8ff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#c9c8ff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. The t, built in the centre (unchanged from the t-only version). */}
          <g className="pl-move">
            <g data-mark transform={MARK_TRANSFORM}>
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
                      strokeWidth={8}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      style={{ animationDelay: `${s + 140}ms, ${s + 680}ms` }}
                    />
                    {PIECE_NODES[i].map(([x, y], j) => (
                      <circle
                        key={j}
                        cx={x}
                        cy={y}
                        r={13}
                        className="pl-node"
                        fill="#e4e3ff"
                        style={{ animationDelay: `${s + j * 25}ms` }}
                      />
                    ))}
                  </g>
                );
              })}
            </g>
          </g>

          {/* 2. Then the wordmark and tagline. */}
          <g fill="#fff">
            <text x="262.64" y="419.96" fontSize="120.88" fontWeight="600" letterSpacing="-2.42">
              {"tecviziq".split("").map((ch, i) => (
                <tspan key={i} className="pl-letter" style={{ animationDelay: `${LETTERS_START + i * 140}ms` }}>
                  {ch}
                </tspan>
              ))}
            </text>
            <text x="293.89" y="452.76" fontSize="20.66" letterSpacing="1.03" fillOpacity="0.75" className="pl-tagline">
              Technology . Vision . Intelligence.
            </text>
          </g>

          <g clipPath="url(#pl-clip)">
            <rect className="pl-sweep" x="-40" y="300" width="160" height="200" fill="url(#pl-sweep)" />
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
