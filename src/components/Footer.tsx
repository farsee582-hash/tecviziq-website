import Link from "next/link";
import { nav, services, site, whatsappLink } from "@/lib/site";
import { Container } from "./Section";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink-2">
      <Container className="grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo size="lg" />
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">{site.tagline}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{site.description}</p>
        </div>

        <div className="md:col-span-3">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Services</h3>
          <ul className="space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="text-cream/80 transition-colors hover:text-peach">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Studio</h3>
          <ul className="space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-cream/80 transition-colors hover:text-peach">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Contact</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-peach">{site.email}</a>
            </li>
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-peach">
                WhatsApp {site.phoneDisplay}
              </a>
            </li>
            <li className="text-muted">{site.location}</li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-cream/80 underline-offset-4 hover:text-peach hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
        <p className="translate-y-[18%] whitespace-nowrap text-center font-display text-[18.5vw] font-semibold leading-none tracking-tighter text-burgundy/35">
          tecviziq
        </p>
      </div>

      <Container className="flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>© 2026 {site.name}. All rights reserved.</p>
        <p className="font-mono uppercase tracking-[0.2em]">Built in the UAE</p>
      </Container>
    </footer>
  );
}
