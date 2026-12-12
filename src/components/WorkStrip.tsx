import Link from "next/link";
import { gallery, projects, services } from "@/lib/site";

/**
 * A slow sideways strip of work tiles between sections. Pauses on hover.
 * Uses real images from `gallery` in site.ts once you add them;
 * until then it shows branded tiles for each concept project and service.
 */
export function WorkStrip() {
  const tiles =
    gallery.length > 0
      ? gallery.map((g) => ({ key: g.src, href: g.href, label: g.label, src: g.src, accent: "#6c151e", tag: g.tag }))
      : [
          ...projects.map((p) => ({ key: p.slug, href: `/work/${p.slug}`, label: p.client, src: "", accent: p.accent, tag: p.category })),
          ...services.map((s, i) => ({
            key: s.slug,
            href: `/services/${s.slug}`,
            label: s.title,
            src: "",
            accent: ["#8e1f2b", "#a97c50", "#6c151e", "#c48a5c"][i % 4],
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
            {t.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.src} alt={t.label} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                style={{
                  background: `radial-gradient(110% 80% at 15% 10%, ${t.accent}55 0%, transparent 60%), radial-gradient(90% 70% at 90% 100%, #a97c5040 0%, transparent 60%), linear-gradient(170deg, #fcf8f4, #efdfcf)`,
                }}
              />
            )}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-fg/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] text-fg/70">{t.tag}</span>
            <span className="absolute bottom-4 left-4 right-4 font-display text-lg leading-tight text-fg transition-colors duration-500 group-hover:text-bg">{t.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
