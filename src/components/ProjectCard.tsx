import Link from "next/link";
import type { Project } from "@/lib/site";
import { Brackets } from "./Brackets";

/** Case study card. Uses a generated gradient "poster" until real imagery is added. */
export function ProjectCard({ project, index, large = false }: { project: Project; index: number; large?: boolean }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div
        className={`grain relative overflow-hidden rounded-2xl border border-line bg-ink-2 ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-105"
          style={{
            background: `radial-gradient(120% 90% at 20% 10%, ${project.accent}cc 0%, transparent 55%), radial-gradient(90% 80% at 90% 100%, #a97c5055 0%, transparent 60%), linear-gradient(160deg, #1d0d10, #0d0607)`,
          }}
        />
        <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
        <Brackets className="absolute inset-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute left-5 top-5 font-mono text-[11px] uppercase tracking-[0.25em] text-peach/80">
          {String(index + 1).padStart(2, "0")} / {project.category}
        </span>
        <span className="absolute bottom-5 left-5 font-display text-5xl font-semibold text-peach/15 sm:text-7xl">
          {project.results[0]?.value}
        </span>
        <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-peach/30 text-peach transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-peach group-hover:text-ink">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-bronze">{project.client}</p>
          <h3 className="mt-2 font-display text-lg leading-snug text-peach transition-colors group-hover:text-white sm:text-xl">
            {project.title}
          </h3>
        </div>
        <span className="shrink-0 font-mono text-xs text-muted">{project.year}</span>
      </div>
    </Link>
  );
}
