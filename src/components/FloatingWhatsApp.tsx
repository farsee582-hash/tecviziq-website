"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Buttons";
import { useSiteDetails } from "./SiteDetails";

/** Floating WhatsApp button. Slides in after a little scrolling and pulses after 20 seconds. Sits above the Vision button when that is on. */
export function FloatingWhatsApp({ raised }: { raised: boolean }) {
  const pathname = usePathname();
  const { whatsapp } = useSiteDetails();
  const [shown, setShown] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    const show = setTimeout(() => setShown(true), 6000);
    const pulse = setTimeout(() => setNudge(true), 20000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(show);
      clearTimeout(pulse);
    };
  }, []);

  // The contact page already has the full form and WhatsApp buttons.
  if (pathname === "/contact") return null;

  return (
    <a
      href={whatsappLink(whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`group fixed z-40 flex items-center gap-3 rounded-full bg-fg py-3 pl-3 pr-3 text-bg shadow-[0_14px_40px_-12px_rgb(42_12_17/0.6)] transition-all duration-500 hover:bg-burgundy ${raised ? "bottom-24 right-5 sm:bottom-[6.75rem] sm:right-7" : "bottom-5 right-5 sm:bottom-7 sm:right-7 sm:pr-5"} ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-bg/10">
        {nudge && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-blush/60" />}
        <WhatsAppIcon className="relative h-5 w-5" />
      </span>
      {!raised && <span className="hidden text-sm font-medium sm:inline">Chat with us</span>}
    </a>
  );
}
