"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { writeEnquiry } from "./enquiry-store";
import type { Enquiry } from "./enquiry-types";
import { services } from "./site";

type Input = Partial<Pick<Enquiry, "source" | "name" | "email" | "phone" | "company" | "services" | "budget" | "timing" | "message">> & { website?: string };

// Stops one visitor flooding the inbox. In memory, so it is per server instance.
const recent = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
const LIMIT = 6;

/** Public: called by the contact form and the brief builder. Everything from the browser is checked here. */
export async function sendEnquiry(input: Input): Promise<{ ok: boolean; error?: string }> {
  if (!input || typeof input !== "object") return { ok: false };
  if (input.website) return { ok: true }; // hidden field that only bots fill in

  const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const brief = input.source === "brief";
  const name = clean(input.name, 100);
  const email = clean(input.email, 200);
  const message = clean(input.message, 5000);
  if (!brief && (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { ok: false, error: "Add your name, a working email and a short message." };
  }

  const now = Date.now();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return { ok: false, error: "You have sent several messages already. Please try again in a few minutes." };
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...times, now]);

  const picked = Array.isArray(input.services) ? input.services : [];
  try {
    await writeEnquiry({
      id: `${now}-${randomUUID()}`,
      createdAt: new Date(now).toISOString(),
      source: brief ? "brief" : "contact",
      name,
      email,
      phone: clean(input.phone, 40),
      company: clean(input.company, 120),
      services: services.map((s) => s.title).filter((t) => picked.includes(t)),
      budget: clean(input.budget, 40),
      timing: clean(input.timing, 40),
      message,
      status: "new",
      note: "",
    });
    return { ok: true };
  } catch (e) {
    console.error("Could not save enquiry", e);
    return { ok: false, error: "We could not save your message." };
  }
}
