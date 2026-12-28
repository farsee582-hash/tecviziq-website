import Link from "next/link";
import type { Project } from "@/lib/site";
import { ProjectMedia } from "./ProjectMedia";

/** Project card: the cover in a glass frame, or a dark gradient for concepts without pictures. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="glass glass-link group block rounded-[1.75rem] p-2.5 pb-6 sm:p-3 sm:pb-7">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-surface">
        {project.cover ? (
          <ProjectMedia media={project.cover} alt="" fill className="transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
        ) : (
          <div aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(110% 90% at 20% 0%, ${project.accent}, transparent 65%), radial-gradient(80% 80% at 90% 100%, #4a47c9, transparent 60%), #0e0e18` }} />
        )}
        <span className="glass-dark absolute left-3 top-3 rounded-full px-3.5 py-1.5 text-xs text-white">{project.concept ? project.label ?? "Concept" : project.category}</span>
        <span className="glass-dark absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full text-white transition-transform duration-500 group-hover:-rotate-45">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className="px-3 pt-5">
        <p className="flex justify-between gap-6 text-sm text-muted"><span>{project.client}</span><span>{project.year}</span></p>
        <h3 className="h3 mt-2 text-balance">{project.title}</h3>
      </div>
    </Link>
  );
}
