import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Performance marketing, content creation, websites and film production from one UAE studio.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Everything your brand needs <span className="text-gradient">online.</span>
          </>
        }
        intro="Pick one service or combine all four. Either way you get one team, one plan and one report."
      />
      <section className="pb-8">
        <Container>
          <ul className="border-t border-line">
            {services.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={i * 60}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group grid items-center gap-6 border-b border-line py-10 transition-colors hover:bg-ink-2 md:grid-cols-12 md:px-6"
                >
                  <span className="font-mono text-sm text-bronze md:col-span-1">{s.number}</span>
                  <h2 className="font-display text-3xl text-peach transition-transform duration-500 group-hover:translate-x-2 sm:text-5xl md:col-span-5">
                    {s.title}
                  </h2>
                  <p className="leading-relaxed text-muted md:col-span-5">{s.short}</p>
                  <span className="hidden justify-self-end md:col-span-1 md:block">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-peach/30 text-peach transition-all duration-500 group-hover:bg-peach group-hover:text-ink">
                      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                        <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <CtaBand title="Not sure where to start?" text="Tell us your goal and budget. We'll suggest the mix of services that gets you there fastest." />
    </>
  );
}
