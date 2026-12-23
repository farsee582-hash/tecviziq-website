"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HoverVideo } from "./HoverVideo";

type Item = { slug: string; number: string; title: string; status: string; short: string; deliverables: string[]; video: string | null };

/**
 * The services, seen by the eye. The eye stays put while the services scroll past, looks at the one
 * you are reading, and weaves that service's symbol in its centre.
 * The threads themselves are drawn by <ThreadEye travel> on the home page: they arrive from the hero.
 */
export function ServicesVision({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const eye = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!list.current || !stage.current) return;
      const wide = innerWidth >= 1024;
      // reading line: the middle of the space under the header, level with the eye, or midway below it on phones
      const line = wide ? innerHeight / 2 + 36 : (stage.current.getBoundingClientRect().bottom + innerHeight) / 2;
      let best = 0, gap = Infinity;
      [...list.current.children].forEach((li, i) => {
        const r = li.getBoundingClientRect(), d = r.top + r.height / 2 - line;
        if (Math.abs(d) < Math.abs(gap)) [best, gap] = [i, d];
      });
      setActive(best);
      const drift = Math.max(-1, Math.min(1, gap / (innerHeight * 0.35)));
      if (eye.current) eye.current.dataset.look = wide ? `-0.85,${(-drift * 0.6).toFixed(2)}` : `0,${(-0.7 - drift * 0.3).toFixed(2)}`;
    };
    const ask = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div data-eye-goal className="relative mt-10 lg:mt-0 lg:grid">
      <div ref={stage} aria-hidden="true" className="pointer-events-none sticky top-[72px] z-10 h-[50vw] max-h-[34svh] bg-bg lg:top-0 lg:z-0 lg:col-start-1 lg:row-start-1 lg:h-svh lg:self-start lg:max-h-none lg:bg-transparent">
        <div
          ref={eye}
          data-eye
          data-shape={items[active].slug}
          className="absolute left-1/2 top-1/2 aspect-square w-[min(44vw,30svh)] -translate-x-1/2 -translate-y-1/2 lg:left-auto lg:right-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:top-[calc(50%+36px)] lg:w-[min(35vw,60svh,500px)] lg:translate-x-0"
        />
        <div className="absolute inset-x-0 top-full h-10 bg-gradient-to-b from-bg to-transparent lg:hidden" />
      </div>
      <ol ref={list} className="relative mx-auto w-full max-w-7xl lg:col-start-1 lg:row-start-1 px-5 pb-[8svh] sm:px-8 lg:pb-[calc(19svh-36px)] lg:pt-[calc(19svh+36px)]">
        {items.map((s, i) => (
          <li key={s.slug} className="flex min-h-[54svh] items-center lg:min-h-[62svh] lg:w-1/2">
            <Link
              href={`/services/${s.slug}`}
              className={`group relative block w-full overflow-hidden rounded-3xl py-6 transition-[opacity,filter] duration-500 hover:opacity-100 hover:blur-none focus-visible:opacity-100 focus-visible:blur-none ${s.video ? "px-6" : ""} ${i === active ? "" : "opacity-30 blur-[3px]"}`}
            >
              {s.video && (
                <span aria-hidden="true" className="absolute inset-0 -z-10">
                  <HoverVideo src={s.video} />
                  <span className="absolute inset-0 bg-bg/75 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                </span>
              )}
              <span className="flex items-center gap-4 font-mono text-sm text-bronze">
                {s.number}
                <span className="text-[10px] uppercase tracking-[0.25em] text-muted">{s.status}...</span>
              </span>
              <h3 className="mt-5 font-display text-[10vw] leading-[1.02] text-fg sm:text-6xl lg:text-[min(4.4vw,68px)]">{s.title.split(" ").map((w, k) => (
                  // keeps "E-commerce" on one line
                  <span key={k}>
                    {k > 0 && " "}
                    <span className="whitespace-nowrap">{w}</span>
                  </span>
                ))}</h3>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{s.short}</p>
              <ul className="mt-6 flex max-w-lg flex-wrap gap-2">
                {s.deliverables.slice(0, 3).map((d) => (
                  <li key={d} className="rounded-full border border-line px-3 py-1 text-xs text-cream/80">
                    {d}
                  </li>
                ))}
              </ul>
              <span className="mt-7 inline-flex items-center gap-2 text-sm text-fg">
                Explore
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" aria-hidden="true">
                  <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
