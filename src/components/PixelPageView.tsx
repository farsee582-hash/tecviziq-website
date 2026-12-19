"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The site moves between pages without a full reload, so the pixel's own PageView
 * only covers the first page. This sends a PageView for every later page as well.
 */
export function PixelPageView() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // the pixel's setup script already counted this one
      return;
    }
    const w = window as unknown as { fbq?: (...a: unknown[]) => void };
    w.fbq?.("track", "PageView");
  }, [pathname]);

  return null;
}
