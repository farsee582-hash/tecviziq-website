import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Brackets } from "@/components/Brackets";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/Reveal";
import { Container, Eyebrow } from "@/components/Section";
import { projects } from "@/lib/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function CaseStudy(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <section className="relative overflow-hidden pb-12 pt-40 sm:pt-48">
        <Container className="relative">
          <Link href="/work" className="font-mono text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-fg">
            ← All work
          </Link>
          <div className="mt-10">
            <Eyebrow>{project.concept ? `Concept project · ${project.client}` : project.client}</Eyebrow>
            <h1 className="max-w-5xl font-display text-4xl font-medium leading-[1.05] tracking-tight text-fg sm:text-6xl">{project.title}</h1>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-line py-6 text-sm sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">{project.concept ? "Client type" : "Client"}</dt>
              <dd className="mt-2 text-cream">{project.client}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Category</dt>
              <dd className="mt-2 text-cream">{project.category}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Services</dt>
              <dd className="mt-2 text-cream">{project.services.join(", ")}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Year</dt>
              <dd className="mt-2 text-cream">{project.year}</dd>
            </div>
          </dl>
        </Container>
      </section>

      <section>
        <Container>
          {/* TODO: replace with the project's hero image or video */}
          <Reveal className="grain relative aspect-[16/8] overflow-hidden rounded-3xl border border-line">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: `radial-gradient(90% 90% at 25% 20%, ${project.accent}40 0%, transparent 62%), radial-gradient(70% 80% at 85% 90%, #a97c5033 0%, transparent 60%), linear-gradient(160deg, #fcf8f4, #f1e3d4)`,
              }}
            />
            <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-70" />
            <Brackets size={22} className="absolute inset-6" />
            <p className="absolute bottom-11 left-12 font-mono text-[11px] uppercase tracking-[0.25em] text-fg/70">
              {project.concept ? "Concept project: an example of how we would approach this brief" : "Project visuals coming soon"}
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Overview</p>
            <p className="mt-4 font-display text-2xl leading-snug text-fg">{project.summary}</p>
          </Reveal>
          <div className="space-y-12 lg:col-span-7 lg:col-start-6">
            <Reveal>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">The challenge</h2>
              <p className="mt-4 text-lg leading-relaxed text-cream/90">{project.challenge}</p>
            </Reveal>
            <Reveal>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Our approach</h2>
              <p className="mt-4 text-lg leading-relaxed text-cream/90">{project.approach}</p>
            </Reveal>
          </div>
        </Container>
      </section>

      {project.beforeAfter && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <Reveal>
              <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Before / After</p>
              <BeforeAfter {...project.beforeAfter} />
            </Reveal>
          </Container>
        </section>
      )}

      <section className="border-y border-line bg-surface py-20">
        <Container>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">What we&apos;d measure</p>
          <ul className="mt-10 grid gap-10 sm:grid-cols-3">
            {project.focus.map((f, i) => (
              <Reveal as="li" key={f} delay={i * 100} className="border-l border-line pl-6">
                <span className="font-mono text-sm text-bronze">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-display text-2xl text-fg sm:text-3xl">{f}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <Link href={`/work/${next.slug}`} className="group block border-b border-line pb-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Next project</p>
            <p className="mt-4 font-display text-3xl text-fg transition-transform duration-500 group-hover:translate-x-3 sm:text-5xl">
              {next.title} →
            </p>
          </Link>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
