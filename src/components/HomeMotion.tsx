"use client";

import { useEffect } from "react";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** All scroll movement on the home page, in one place. */
export function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-home]")!;
    const get = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
    const words = get("[data-words]"), w = [...root.querySelectorAll<HTMLElement>("[data-w]")], stone = get("[data-stone]");
    const grow = get("[data-grow]"), growIn = get("[data-grow-in]"), float = get("[data-float]");
    const side = get("[data-side]"), track = get("[data-track]"), tint = get("[data-tint]");
    const caps = get("[data-caps]"), c = [...root.querySelectorAll<HTMLElement>("[data-c]")], engrave = get("[data-engrave]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) get<HTMLVideoElement>("[data-hero]")?.pause();
    let raf = 0, travel = 0;
    const through = (el: HTMLElement) => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight));

    const draw = () => {
      raf = 0;
      const H = innerHeight;
      if (words) {
        const p = through(words), lit = calm ? 1e3 : clamp((p - 0.04) / 0.72) * (w.length + 5);
        w.forEach((e, i) => (e.style.opacity = String(0.14 + 0.86 * clamp((lit - i) / 5))));
        if (stone && !calm) stone.style.transform = `rotate(${p * 24 - 12}deg) scale(${0.86 + p * 0.22})`;
      }
      if (grow && growIn && !calm) {
        const p = clamp((H - grow.getBoundingClientRect().top) / (H * 0.95));
        growIn.style.transform = `scale(${0.62 + 0.38 * p * (2 - p)})`;
      }
      if (float && !calm) {
        const r = float.parentElement!.getBoundingClientRect(), p = (r.top + r.height / 2 - H / 2) / H;
        float.style.transform = `translateY(${p * 90}px) rotate(${p * -10}deg)`;
      }
      if (side && track && travel) track.style.transform = `translate3d(${-through(side) * travel}px,0,0)`;
      if (tint) {
        const r = tint.getBoundingClientRect(), p = clamp((-r.top - H * 0.5) / Math.max(1, r.height * 0.42));
        tint.style.setProperty("--p", String(p));
      }
      if (caps) {
        const p = calm ? 1 : clamp((H * 0.45 - caps.getBoundingClientRect().top) / (caps.offsetHeight - H * 0.55));
        c.forEach((e, i) => {
          const o = clamp((p - 0.06 - i * 0.1) / 0.12);
          e.style.opacity = String(o);
          e.style.transform = `translateY(${(1 - o) * 40}px)`;
        });
        if (engrave) {
          engrave.style.opacity = String(clamp((H - caps.getBoundingClientRect().top) / H) * 0.6);
          engrave.style.transform = `scale(${1 + p * 0.1})`;
        }
      }
    };
    const ask = () => {
      raf ||= requestAnimationFrame(draw);
    };
    // the sideways gallery needs as much height as it is wide
    const measure = () => {
      travel = 0;
      if (side && track) {
        side.style.height = "";
        track.style.transform = "";
        if (matchMedia("(min-width: 900px)").matches) {
          travel = Math.max(0, track.scrollWidth - innerWidth);
          side.style.height = `${innerHeight + travel}px`;
        }
      }
      ask();
    };
    measure();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", measure);
    };
  }, []);
  return null;
}
