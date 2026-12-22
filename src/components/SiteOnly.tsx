"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides the header, footer, intro, chat button and tracking on /admin. */
export function SiteOnly({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
