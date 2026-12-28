import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
      <PageHero art={slug} title={service.title} intro={service.intro}>
        <ul className="mt-9 flex flex-wrap gap-2" aria-label="Tools we use">
          {service.tools.map((t) => (
            <li key={t} className="glass rounded-full px-4 py-2 text-sm text-white">{t}</li>
          ))}
        </ul>
      </PageHero>

      <section className="py-14 sm:py-20">
        <Container className="grid gap-5 lg:grid-cols-12">
          <Reveal className="glass rounded-[2rem] p-7 sm:p-11 lg:col-span-7">
            <h2 className="h2">What we make</h2>
            <ul className="mt-8 divide-y divide-white/10">
              {service.deliverables.map((d) => (
                <li key={d} className="py-4 text-white/90 sm:text-lg">{d}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="glass flex flex-col rounded-[2rem] p-7 sm:p-11 lg:col-span-5">
            <h2 className="h2">What it improves</h2>
            <ul className="mt-8 space-y-5 lg:mt-auto lg:pt-16">
              {service.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-4 text-xl font-light leading-snug text-white sm:text-2xl">
                  <svg viewBox="0 0 20 20" className="mt-1 h-6 w-6 shrink-0" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#4a47c9" /><path d="m6 10.3 2.7 2.6L14 7.6" fill="none" stroke="#fff" strokeWidth="1.6" /></svg>
                  {o}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading title="How the work runs" />
          <ol className="panes mt-12" data-cols="4">
            {service.steps.map((p, i) => (
              <Reveal as="li" key={i} delay={i * 80} className="glass spotlight rounded-3xl p-7">
                <span className="text-sm text-bronze">{i + 1}</span>
                <h3 className="h3 mt-8 lg:mt-16">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-14 sm:py-20">
          <Container>
            <SectionHeading title="Seen in action" />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {related.map((p) => (
                <Reveal key={p.slug}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="pt-14 sm:pt-20">
        <Container>
          <h2 className="h2">Other services</h2>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {others.map((s) => (
              <li key={s.slug} className="max-lg:last:col-span-2">
                <Link href={`/services/${s.slug}`} className="glass glass-link flex h-full min-h-44 flex-col justify-between rounded-3xl p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/${s.slug}.webp`} alt="" loading="lazy" width={900} height={900} className="-ml-4 -mt-4 h-28 w-28" />
                  <span className="text-lg font-light leading-tight text-white">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaBand title={`Let's talk ${service.title.toLowerCase()}.`} />
    </>
  );
}
