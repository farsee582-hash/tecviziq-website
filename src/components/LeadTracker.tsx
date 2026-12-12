"use client";

import { useEffect } from "react";
import { trackLead } from "@/lib/track";

/** Counts every WhatsApp or email link click on the site as a lead event. */
export function LeadTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      if (href.startsWith("https://wa.me/")) trackLead("whatsapp_click");
      else if (href.startsWith("mailto:")) trackLead("email_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
