"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type ServiceItem = { slug: string; title: string; short: string; video: string | null };

const STEP = 1500; // each service is shown for 1.5 seconds
const REST = 6000; // longer after someone picks one, so there is time to read

/**
 * The six services, shown one after another. On computers they open side by side; on phones
 * there is one large card with the six pictures below it to tap.
 * It waits while the pointer or keyboard is on it, while it is off screen, and for reduced motion.
 */
export function Services({ items }: { items: ServiceItem[] }) {
  const box = useRef<HTMLDivElement>(null);
  const swipe = useRef(0);
  const [now, setNow] = useState({ at: 0, time: STEP });
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const run = seen && !held && !paused;
  const n = items.length;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setNow((v) => ({ at: (v.at + 1) % n, time: STEP })), now.time);
    return () => clearTimeout(t);
  }, [run, now, n]);

  const pick = (at: number, time = REST) => setNow({ at: (at + n) % n, time });
  const bar = (i: number) => (
    <span key={i === now.at ? `${i}-${run}` : i} className="svc-bar" data-now={i === now.at || undefined} data-done={i < now.at || undefined} data-run={(i === now.at && run) || undefined} style={{ "--t": `${now.time}ms` } as React.CSSProperties}><i /></span>
  );
  const picture = (s: ServiceItem, on: boolean, className: string) =>
    s.video && on ? (
      <video src={s.video} autoPlay muted loop playsInline aria-hidden="true" className={className} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/media/${s.slug}.webp`} alt="" loading="lazy" width={900} height={900} className={className} />
    );
  const current = items[now.at];

  return (
    <div ref={box}>
      <ul
        className="acc glass"
        onPointerLeave={() => setHeld(false)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      >
        {items.map((s, i) => {
          const open = () => { setHeld(true); pick(i, STEP); };
          return (
            <li key={s.slug} data-on={i === now.at || undefined} onPointerEnter={open}>
              <Link href={`/services/${s.slug}`} onFocus={open}>
                {picture(s, i === now.at, "acc-pic")}
                <span className="acc-title">{s.title}</span>
                <span className="acc-short">{s.short}</span>
              </Link>
              {i === now.at && bar(i)}
            </li>
          );
        })}
      </ul>

      <div className="svc-phone">
        <Link
          href={`/services/${current.slug}`}
          className="glass relative block h-[27rem] overflow-hidden rounded-[1.75rem]"
          onTouchStart={(e) => { swipe.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - swipe.current; if (Math.abs(d) > 45) pick(now.at - Math.sign(d)); }}
        >
          <span aria-hidden="true" className="absolute inset-x-5 top-5 z-10 grid grid-cols-6 gap-1.5">{items.map((_, i) => bar(i))}</span>
          {items.map((s, i) => (
            <span key={s.slug} aria-hidden="true" className={`absolute inset-x-0 top-6 flex justify-center transition-[opacity,transform] duration-500 ${i === now.at ? "" : i < now.at ? "-translate-x-10 opacity-0" : "translate-x-10 opacity-0"}`}>
              {picture(s, i === now.at, "aspect-square h-auto w-[17.5rem] object-cover")}
            </span>
          ))}
          <span className="glass-dark absolute inset-x-3 bottom-3 block min-h-[8.6rem] rounded-[1.25rem] p-5">
            <span className="flex items-center justify-between gap-3 text-[1.45rem] font-light leading-tight tracking-tight text-white">
              {current.title}
              <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="mt-2 block text-sm leading-relaxed text-white/75">{current.short}</span>
          </span>
        </Link>
        <div role="group" aria-label="Choose a service" className="mt-3 grid grid-cols-6 gap-2">
          {items.map((s, i) => (
            <button key={s.slug} type="button" aria-label={s.title} aria-pressed={i === now.at} onClick={() => pick(i)} className={`glass aspect-square overflow-hidden rounded-2xl transition-opacity duration-300 ${i === now.at ? "border-bronze!" : "opacity-60"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${s.slug}.webp`} alt="" loading="lazy" width={900} height={900} className="h-full w-full scale-110 object-cover" />
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => setPaused(!paused)} className="mx-auto mt-5 flex min-h-11 items-center gap-2 px-4 text-xs text-white/65 transition-colors hover:text-white motion-reduce:hidden">
        <PlayIcon playing={!paused} /> {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}

export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
      {playing ? <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" /> : <path d="M3 1.2 10.4 6 3 10.8z" />}
    </svg>
  );
}
