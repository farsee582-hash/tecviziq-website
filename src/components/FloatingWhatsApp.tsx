"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Buttons";
import { useSiteDetails } from "./SiteDetails";

/** Round glass WhatsApp button, beside the chat bar. Pulses once someone has been here 20 seconds. */
export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { whatsapp } = useSiteDetails();
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const pulse = setTimeout(() => setNudge(true), 20000);
    return () => clearTimeout(pulse);
  }, []);

  // The contact page already has the full form and WhatsApp buttons.
  if (pathname === "/contact") return null;

  return (
    <a
      href={whatsappLink(whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="site-ui glass-dark fixed bottom-4 right-4 z-40 grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full text-white transition-colors hover:text-bronze sm:bottom-5 sm:right-6"
    >
      {nudge && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-bronze/25 [animation-iteration-count:3]" />}
      <WhatsAppIcon className="relative h-5 w-5" />
    </a>
  );
}
