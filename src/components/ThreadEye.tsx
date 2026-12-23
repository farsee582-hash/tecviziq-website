"use client";

import { useEffect, useRef } from "react";
import { mountEye } from "@/lib/thread-eye";

/**
 * The thread eye: thousands of threads run in from above and wind themselves into an eye,
 * with the Tecviziq "t" (also threads) at its centre.
 *
 * It fills its nearest positioned parent. Where the eye sits, and how big it is, comes from an
 * element with `data-eye` inside the same section, so placing it is plain CSS.
 *
 * mode "load":   forms once the page (and the intro) is ready, unwinds as you scroll past.
 * mode "scroll": forms as the section scrolls into view.
 *
 * travel: the section holds two eyes. Scrolling unwinds the first, thread by thread, and winds the same
 * threads onto the last one, finishing when the element marked `data-eye-goal` reaches the top.
 */
export function ThreadEye({ mode = "load", lift = 0, density = 1, travel = false }: { mode?: "load" | "scroll"; lift?: number; density?: number; travel?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? mountEye(ref.current, { mode, lift, density, travel }) : undefined), [mode, lift, density, travel]);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />;
}
