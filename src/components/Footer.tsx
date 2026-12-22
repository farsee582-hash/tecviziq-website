import Link from "next/link";
import { getContent } from "@/lib/content";
import { nav, services, site, whatsappLink } from "@/lib/site";
import { Container } from "./Section";
import { Logo } from "./Logo";

export async function Footer() {
  const { contact, socials } = await getContent();
  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface">
      <Container className="grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo size="lg" />
          
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{site.description}</p>
        </div>

        <div className="md:col-span-3">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Services</h3>
          <ul className="space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="text-cream/80 transition-colors hover:text-fg">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Studio</h3>
          <ul className="space-y-2.5 text-sm">
            {[...nav, { label: "Privacy policy", href: "/privacy" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-cream/80 transition-colors hover:text-fg">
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
              <a href={`mailto:${contact.email}`} className="hover:text-fg">{contact.email}</a>
            </li>
            <li>
              <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                WhatsApp {contact.phone}
              </a>
            </li>
            <li className="text-muted">{contact.location}</li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-cream/80 underline-offset-4 hover:text-fg hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
        <p className="translate-y-[18%] whitespace-nowrap text-center font-display text-[18.5vw] font-semibold leading-none tracking-tighter text-burgundy/[0.07]">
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
