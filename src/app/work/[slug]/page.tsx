import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Brackets } from "@/components/Brackets";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/Reveal";
import { Container, Eyebrow } from "@/components/Section";
import { ProjectMedia } from "@/components/ProjectMedia";
import { getProjects } from "@/lib/projects";

// Pages are built in full before they are served, so unknown addresses return a real 404.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  const images = p.cover?.type === "image" ? [p.cover.url] : undefined;
  return {
    title: p.title,
    description: p.summary || undefined,
    alternates: { canonical: `/work/${slug}` },
    ...(images && { openGraph: { title: p.title, description: p.summary, images } }),
  };
}

export default async function CaseStudy(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const projects = await getProjects();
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
            <Eyebrow>{project.concept ? `Concept project · ${project.client}` : project.client || "Project"}</Eyebrow>
            <h1 className="max-w-5xl font-display text-4xl font-medium leading-[1.05] tracking-tight text-fg sm:text-6xl">{project.title}</h1>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-y border-line py-6 text-sm sm:grid-cols-4">
            {[
              [project.concept ? "Client type" : "Client", project.client],
              ["Category", project.category],
              ["Services", project.services.join(", ")],
              ["Year", project.year],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">{label}</dt>
                    <dd className="mt-2 text-cream">{value}</dd>
                  </div>
                ),
            )}
          </dl>
        </Container>
      </section>

      <section>
        <Container>
          {project.cover ? (
            <div className="overflow-hidden rounded-3xl border border-line">
              <ProjectMedia media={project.cover} alt={project.title} eager />
            </div>
          ) : (
          <Reveal className="grain relative aspect-[16/8] overflow-hidden rounded-3xl border border-line">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: `radial-gradient(90% 90% at 25% 20%, ${project.accent}40 0%, transparent 62%), radial-gradient(70% 80% at 85% 90%, #6b69e033 0%, transparent 60%), linear-gradient(160deg, #f8f8fd, #e7e7f6)`,
              }}
            />
            <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-70" />
            <Brackets size={22} className="absolute inset-6" />
            <p className="absolute bottom-11 left-12 font-mono text-[11px] uppercase tracking-[0.25em] text-fg/70">
              {project.concept ? "Concept project: an example of how we would approach this brief" : "Project visuals coming soon"}
            </p>
          </Reveal>
          )}
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          {project.summary && (
            <Reveal className="lg:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">Overview</p>
              <p className="mt-4 font-display text-2xl leading-snug text-fg">{project.summary}</p>
            </Reveal>
          )}
          <div className="space-y-12 lg:col-span-7 lg:col-start-6">
            {[
              ["The challenge", project.challenge],
              ["Our approach", project.approach],
            ].map(
              ([title, body]) =>
                body && (
                  <Reveal key={title}>
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">{title}</h2>
                    <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-cream/90">{body}</p>
                  </Reveal>
                ),
            )}
          </div>
        </Container>
      </section>

      {project.media && project.media.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <div className="gap-6 md:columns-2">
              {project.media.map((m, i) => (
                <div key={m.url} className="mb-6 break-inside-avoid overflow-hidden rounded-2xl border border-line">
                  <ProjectMedia media={m} alt={`${project.title}, image ${i + 1}`} />
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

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

      {project.focus.length > 0 && (
      <section className="border-y border-line bg-surface py-20">
        <Container>
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">{project.concept ? "What we'd measure" : "Highlights"}</p>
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
      )}

      {next.slug !== project.slug && (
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
      )}

      <CtaBand />
    </>
  );
}
