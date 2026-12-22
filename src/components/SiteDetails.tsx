"use client";

import { createContext, useContext, type ReactNode } from "react";
import { site } from "@/lib/site";

type Details = { whatsapp: string; email: string };
const Context = createContext<Details>({ whatsapp: site.whatsapp, email: site.email });

/** Gives browser components the contact details saved in the admin panel. */
export function SiteDetails({ whatsapp, email, children }: Details & { children: ReactNode }) {
  return <Context value={{ whatsapp, email }}>{children}</Context>;
}
export const useSiteDetails = () => useContext(Context);
