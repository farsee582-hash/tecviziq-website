"use client";

import { useEffect, useRef } from "react";
import { mountEye } from "@/lib/thread-eye";

/**
 * The thread eye: thousands of threads wind in from outside and weave themselves into an eye,
 * with the Tecviziq "t" (also threads) at its centre.
 *
 * It fills its nearest positioned parent. Where the eye sits, and how big it is, comes from an
 * element with `data-eye` inside the same section, so placing it is plain CSS.
 *
 * mode "load":   forms once the page (and the intro) is ready, loosens as you scroll past.
 * mode "scroll": forms as the section scrolls into view.
 */
export function ThreadEye({ mode = "load", lift = 0, density = 1 }: { mode?: "load" | "scroll"; lift?: number; density?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? mountEye(ref.current, { mode, lift, density }) : undefined), [mode, lift, density]);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />;
}
