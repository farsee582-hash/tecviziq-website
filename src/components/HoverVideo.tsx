"use client";

import { useEffect, useRef } from "react";

/**
 * Muted clip that plays while its parent `.group` is hovered and fades out after.
 * Loads nothing until the first hover, and stays off on touch screens.
 */
export function HoverVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest(".group");
    if (!video || !card || !matchMedia("(hover: hover)").matches) return;
    const play = () => {
      if (!video.src) video.src = src;
      video.play().catch(() => {});
    };
    const stop = () => video.pause();
    card.addEventListener("mouseenter", play);
    card.addEventListener("mouseleave", stop);
    return () => {
      card.removeEventListener("mouseenter", play);
      card.removeEventListener("mouseleave", stop);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
    />
  );
}
