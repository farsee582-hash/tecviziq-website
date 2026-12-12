"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a stat up from 0 when it scrolls into view ("100+" → 0…100+).
 * Values without a leading number (e.g. "UAE · IN") are shown as they are.
 * The server renders the final value, so search engines and no-JS visitors see it.
 */
export function CountUp({ value, duration = 1600 }: { value: string; duration?: number }) {
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState<number | null>(null); // null = show final value

  useEffect(() => {
    const el = ref.current;
    if (target === null || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        // First report while off screen: park at 0 so it can count up later.
        if (!entry.isIntersecting) {
          setN((v) => (v === null ? 0 : v));
          return;
        }
        io.disconnect();
        const start = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {target === null || n === null ? value : `${n}${suffix}`}
    </span>
  );
}
