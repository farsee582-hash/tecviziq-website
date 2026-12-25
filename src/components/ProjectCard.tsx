import Link from "next/link";
import type { Project } from "@/lib/site";
import { Brackets } from "./Brackets";
import { ProjectMedia } from "./ProjectMedia";

/** Case study card. Shows the uploaded cover, or a generated gradient "poster" for concepts. */
export function ProjectCard({ project, index, large = false }: { project: Project; index: number; large?: boolean }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div
        data-cursor="eye"
        className={`eyelid grain relative overflow-hidden rounded-2xl border border-line bg-surface ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-105"
          style={{
            background: `radial-gradient(120% 90% at 20% 10%, ${project.accent}3d 0%, transparent 60%), radial-gradient(90% 80% at 90% 100%, #6b69e030 0%, transparent 60%), linear-gradient(160deg, #f8f8fd, #e7e7f6)`,
          }}
        />
        {project.cover ? (
          <ProjectMedia media={project.cover} alt="" fill className="transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
        ) : (
          <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
        )}
        <Brackets className="absolute inset-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className={`absolute font-mono text-[11px] uppercase tracking-[0.25em] ${project.cover ? "left-4 top-4 rounded-full bg-bg/90 px-3 py-1.5 text-fg" : "left-5 top-5 text-fg/80"}`}>
          {[String(index + 1).padStart(2, "0"), project.category].filter(Boolean).join(" / ")}
        </span>
        {!project.cover && (
          <span className="absolute bottom-6 left-5 max-w-[70%] font-display text-3xl font-semibold leading-tight text-fg/15 sm:text-5xl">
            {project.services[0]}
          </span>
        )}
        {project.concept && (
          <span className={`absolute right-5 top-4 rounded-full border border-bronze/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-bronze ${project.cover ? "bg-bg/90 max-sm:hidden" : "bg-bg/70 backdrop-blur"}`}>
            Concept
          </span>
        )}
        <span className={`absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-fg/30 text-fg transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-fg group-hover:text-bg ${project.cover ? "bg-bg/90" : ""}`}>
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-bronze">{project.concept ? `Concept · ${project.client}` : project.client}</p>
          <h3 className="mt-2 text-balance font-display text-lg leading-snug text-fg transition-colors group-hover:text-bronze sm:text-xl">
            {project.title}
          </h3>
        </div>
        <span className="shrink-0 font-mono text-xs text-muted">{project.year}</span>
      </div>
    </Link>
  );
}
