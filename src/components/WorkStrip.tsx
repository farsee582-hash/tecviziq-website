import Link from "next/link";
import { getProjects } from "@/lib/projects";
import { gallery, services } from "@/lib/site";
import { ProjectMedia } from "./ProjectMedia";

/**
 * A slow sideways strip of work tiles between sections. Pauses on hover.
 * Uses real images from `gallery` in site.ts once you add them;
 * until then it shows branded tiles for each concept project and service.
 */
export async function WorkStrip() {
  const projects = await getProjects();
  const tiles =
    gallery.length > 0
      ? gallery.map((g) => ({ key: g.src, href: g.href, label: g.label, cover: { url: g.src, type: "image" as const }, accent: "#2c2a7e", tag: g.tag }))
      : [
          ...projects.map((p) => ({ key: p.slug, href: `/work/${p.slug}`, label: p.client || p.title, cover: p.cover, accent: p.accent, tag: p.category })),
          ...services.map((s, i) => ({
            key: s.slug,
            href: `/services/${s.slug}`,
            label: s.title,
            cover: undefined,
            accent: ["#3d3aa8", "#6b69e0", "#2c2a7e", "#8583ea"][i % 4],
            tag: s.status,
          })),
        ];
  const row = [...tiles, ...tiles];

  return (
    <section aria-label="Work and services" className="overflow-hidden py-10">
      <div className="animate-strip flex w-max gap-5 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <Link
            key={`${t.key}-${i}`}
            href={t.href}
            tabIndex={i >= tiles.length ? -1 : undefined}
            aria-hidden={i >= tiles.length ? true : undefined}
            className="group grain relative block aspect-[4/5] w-56 shrink-0 overflow-hidden rounded-2xl border border-line sm:w-64"
          >
            {t.cover ? (
              <ProjectMedia media={t.cover} alt="" fill className="transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                style={{
                  background: `radial-gradient(110% 80% at 15% 10%, ${t.accent}55 0%, transparent 60%), radial-gradient(90% 70% at 90% 100%, #6b69e040 0%, transparent 60%), linear-gradient(170deg, #f8f8fd, #e4e4f4)`,
                }}
              />
            )}
            <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t to-transparent transition-opacity duration-500 ${t.cover ? "from-fg/85" : "from-fg/60 opacity-0 group-hover:opacity-100"}`} />
            {t.tag && (
              <span className={`absolute font-mono text-[10px] uppercase tracking-[0.2em] ${t.cover ? "left-3 top-3 rounded-full bg-bg/90 px-2.5 py-1 text-fg" : "left-4 top-4 text-fg/70"}`}>{t.tag}</span>
            )}
            <span className={`absolute bottom-4 left-4 right-4 font-display text-lg leading-tight transition-colors duration-500 group-hover:text-bg ${t.cover ? "text-bg" : "text-fg"}`}>{t.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
