import "server-only";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { defaults, sectionValue } from "./content-schema";
import { services as baseServices, type Service } from "./site";
import type { Media } from "./work-types";
import { readContent } from "./works-store";

export const CONTENT_TAG = "content";

/** All page text and settings: admin edits on top of the defaults. Cached until something is saved. */
export async function getContent() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const saved = await readContent();
  const pick = <K extends keyof typeof defaults>(id: K) => sectionValue(id, saved) as (typeof defaults)[K];

  const services: Service[] = baseServices.map((s) => {
    const { video, ...text } = sectionValue(`service-${s.slug}`, saved) as Partial<Service> & { video?: Media | null };
    return { ...s, ...text, video: (video as Media | null)?.url };
  });
  const contact = pick("contact");
  const socials = [
    { label: "Instagram", href: contact.instagram },
    { label: "LinkedIn", href: contact.linkedin },
    { label: "X", href: contact.x },
    { label: "Facebook", href: contact.facebook },
    { label: "YouTube", href: contact.youtube },
  ].filter((s) => s.href);
  const home = pick("home");
  return {
    home: { ...home, steps: home.steps.map((s, i) => ({ ...s, step: String(i + 1).padStart(2, "0") })) },
    about: pick("about"),
    reviews: pick("reviews").items,
    logos: pick("logos").items,
    privacy: pick("privacy").items,
    seo: pick("seo"),
    vision: pick("vision"),
    contact,
    socials,
    services,
  };
}

export async function pageMetadata(page: "services" | "work" | "about" | "contact"): Promise<Metadata> {
  const { seo } = await getContent();
  return { title: seo[`${page}Title`], description: seo[`${page}Text`], alternates: { canonical: `/${page}` } };
}
