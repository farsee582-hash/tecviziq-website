/** Fire a conversion event (used when someone clicks to WhatsApp or sends a brief). */
export function trackLead(source: string) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
  w.gtag?.("event", "generate_lead", { method: source });
  w.fbq?.("track", "Lead", { content_name: source });
}
