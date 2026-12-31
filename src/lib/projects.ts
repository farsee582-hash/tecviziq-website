import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { biProject, projects as concepts, type Project } from "./site";
import type { Work } from "./work-types";
import { readWorks } from "./works-store";

export const WORKS_TAG = "works";

const toProject = (w: Work): Project => ({
  slug: w.slug,
  client: w.client,
  title: w.title,
  category: w.category,
  services: w.services,
  year: w.year,
  concept: false,
  summary: w.summary,
  challenge: w.challenge,
  approach: w.approach,
  focus: w.focus,
  accent: "#2c2a7e",
  cover: w.cover ?? undefined,
  media: w.media,
  beforeAfter: w.before && w.after ? { before: w.before.url, after: w.after.url } : undefined,
});

/**
 * Everything shown under Work: published uploads first, then the BI demo and the concept projects
 * from site.ts (unless they are switched off in /admin). Cached until a work is saved.
 */
export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(WORKS_TAG);
  cacheLife("max");
  const { works, showConcepts } = await readWorks();
  const live = works.filter((w) => w.published).map(toProject);
  return live.length && !showConcepts ? [...live, biProject] : [...live, biProject, ...concepts];
}

/** The project after this one, skipping sample concepts. Undefined when there is no other. */
export function nextProject(projects: Project[], slug: string): Project | undefined {
  const real = projects.filter((p) => !p.concept || p.label);
  const next = real[(real.findIndex((p) => p.slug === slug) + 1) % real.length];
  return next?.slug === slug ? undefined : next;
}
