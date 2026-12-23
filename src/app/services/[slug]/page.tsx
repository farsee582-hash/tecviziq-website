import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Brackets } from "@/components/Brackets";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { getContent } from "@/lib/content";
import { getProjects } from "@/lib/projects";
import { services } from "@/lib/site";

// Pages are built in full before they are served, so unknown addresses return a real 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const s = (await getContent()).services.find((x) => x.slug === slug);
  return s ? { title: s.title, description: s.short, alternates: { canonical: `/services/${slug}` } } : {};
}

export default async function ServicePage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const { services: all } = await getContent();
  const service = all.find((s) => s.slug === slug);
  if (!service) notFound();

  const projects = await getProjects();
  const related = projects.filter((p) => p.services.includes(service.title)).slice(0, 2);
  const others = all.filter((s) => s.slug !== service.slug);

  return (
    <>
      <PageHero shape={slug} eyebrow={`Service ${service.number}`} title={service.title} intro={service.intro}>
        <ul className="mt-10 flex flex-wrap gap-2">
          {service.tools.map((t) => (
            <li key={t} className="rounded-full border border-line bg-surface/60 px-4 py-1.5 font-mono text-xs text-cream/80">
              {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="What's included" title="Deliverables" />
            <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {service.deliverables.map((d, i) => (
                <Reveal as="li" key={d} delay={i * 50} className="flex items-center gap-4 bg-bg p-6">
                  <span className="font-mono text-xs text-bronze">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-cream">{d}</span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Reveal className="grain relative overflow-hidden rounded-2xl border border-line bg-surface p-8 sm:p-10">
              <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blush blur-[90px]" />
              <Brackets className="absolute inset-4" />
              <div className="relative">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">What you get</p>
                <ul className="mt-8 space-y-6">
                  {service.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-4 font-display text-xl text-fg sm:text-2xl">
                      <span className="mt-3 h-1.5 w-1.5 shrink-0 rotate-45 bg-bronze" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Process" title="How the work runs" />
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {service.steps.map((p, i) => (
              <Reveal as="li" key={i} delay={i * 80} className="border-t border-bronze/50 pt-6">
                <span className="font-mono text-sm text-bronze">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-display text-lg text-fg">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-16 sm:py-24">
          <Container>
            <SectionHeading eyebrow="Related work" title="Seen in action" />
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {related.map((p) => (
                <Reveal key={p.slug}>
                  <ProjectCard project={p} index={projects.indexOf(p)} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="py-16">
        <Container>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Other services</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {others.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group rounded-2xl border border-line p-6 transition-colors hover:border-bronze hover:bg-surface">
                <span className="font-mono text-xs text-bronze">{s.number}</span>
                <p className="mt-3 font-display text-lg text-fg">{s.title}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand title={`Let's talk ${service.title.toLowerCase()}.`} />
    </>
  );
}
