import Link from "next/link";
import type { Project } from "@/lib/site";
import { ProjectMedia } from "./ProjectMedia";

/** Wide glass link to the next project. */
export function NextProject({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="glass glass-link group grid items-center gap-6 rounded-[2rem] p-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-10">
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[1.4rem] bg-surface">
        {project.cover && <ProjectMedia media={project.cover} alt="" fill className="transition-transform duration-[1.2s] ease-out group-hover:scale-105" />}
      </span>
      <span className="block px-4 pb-5 sm:pb-0 sm:pe-10">
        <span className="text-muted">Next project</span>
        <span className="h2 mt-3 block text-balance">{project.title} →</span>
      </span>
    </Link>
  );
}
