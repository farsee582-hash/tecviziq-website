"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "./Services";

/** The work showreel in a glass frame. It loads and plays only while it is on screen. */
export function Showreel({ src, small, poster }: { src: string; small?: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false); // paused by the visitor
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false); // the still picture waits until the visitor comes closer

  useEffect(() => {
    const v = video.current!;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped.current) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.2 });
    io.observe(v);
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "120% 0px" });
    soon.observe(v);
    return () => { io.disconnect(); soon.disconnect(); };
  }, []);

  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div data-grow-in className="glass relative mx-auto max-w-[1720px] rounded-[1.75rem] p-2 sm:rounded-[2.25rem] sm:p-3">
      <video
        ref={video}
        poster={near ? poster : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-label="Work showreel: brands, packaging, online stores and print by Tecviziq"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="aspect-square w-full rounded-[1.35rem] bg-surface object-cover sm:aspect-[16/10] sm:max-h-[86svh] sm:rounded-[1.6rem]"
      >
        {small && <source src={small} type="video/mp4" media="(max-width: 767px)" />}
        <source src={src} />
      </video>
      <div className="glass-dark absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 rounded-2xl py-2 pe-2 ps-4 sm:ps-5 text-white sm:inset-x-auto sm:bottom-8 sm:left-8 sm:gap-10">
        <h2 className="whitespace-nowrap text-[13px] sm:text-base">Work showreel</h2>
        <div className="flex gap-2">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause the showreel" : "Play the showreel"} className="grid h-11 w-11 place-items-center rounded-xl bg-white/12 transition-colors hover:bg-white/25"><PlayIcon playing={playing} /></button>
          <Link href="/work" className="grid h-11 place-items-center whitespace-nowrap rounded-xl bg-white px-4 text-[13px] sm:px-5 sm:text-sm font-medium text-bg transition-colors hover:bg-[#c9c8ff]">See all work</Link>
        </div>
      </div>
    </div>
  );
}
