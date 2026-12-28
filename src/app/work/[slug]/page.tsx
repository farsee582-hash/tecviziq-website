import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BeforeAfter } from "@/components/BeforeAfter";
import { CtaBand } from "@/components/CtaBand";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { NextProject } from "@/components/NextProject";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ProjectMedia } from "@/components/ProjectMedia";
import { getProjects } from "@/lib/projects";
import { biProject } from "@/lib/site";

// Pages are built in full before they are served, so unknown addresses return a real 404.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  // The BI demo has a page of its own.
  return (await getProjects()).filter((p) => p.slug !== biProject.slug).map((p) => ({ slug: p.slug }));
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
      <section className="pb-8 pt-32 sm:pt-40">
        <Container>
          <Link href="/work" className="glass glass-link inline-block rounded-full px-5 py-2.5 text-sm text-white">← All work</Link>
          <p className="mt-10 text-bronze">{project.concept ? `Concept project, ${project.client}` : project.client || "Project"}</p>
          <h1 className="h1 mt-3 max-w-5xl text-balance"><span className="rise"><span>{project.title}</span></span></h1>
          <dl className="glass mt-10 grid grid-cols-2 gap-6 rounded-3xl p-6 text-sm sm:grid-cols-4 sm:p-8">
            {[
              [project.concept ? "Client type" : "Client", project.client],
              ["Category", project.category],
              ["Services", project.services.join(", ")],
              ["Year", project.year],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="text-muted">{label}</dt>
                    <dd className="mt-1.5 text-base text-white">{value}</dd>
                  </div>
                ),
            )}
          </dl>
        </Container>
      </section>

      <Container>
        {project.cover ? (
          <div className="glass overflow-hidden rounded-[1.75rem] p-2 sm:rounded-[2.25rem] sm:p-3">
            <div className="overflow-hidden rounded-[1.35rem] sm:rounded-[1.6rem]"><ProjectMedia media={project.cover} alt={project.title} eager /></div>
          </div>
        ) : (
          <div className="glass relative aspect-[4/3] overflow-hidden rounded-[2rem] sm:aspect-[16/8]" style={{ background: `radial-gradient(90% 90% at 20% 0%, ${project.accent}, transparent 65%), radial-gradient(70% 80% at 90% 100%, #4a47c9, transparent 62%)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/mark.webp" alt="" className="drift absolute left-1/2 top-[8%] h-[84%] w-auto -translate-x-1/2" />
            <p className="absolute bottom-6 left-6 right-6 text-sm text-white/85 sm:bottom-8 sm:left-9">
              {project.concept ? "Concept project: an example of how we would approach this brief" : "Project visuals coming soon"}
            </p>
          </div>
        )}
      </Container>

      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          {project.summary && (
            <Reveal className="lg:col-span-5">
              <p className="h3 text-balance">{project.summary}</p>
            </Reveal>
          )}
          <div className="space-y-5 lg:col-span-7">
            {[
              ["The challenge", project.challenge],
              ["Our approach", project.approach],
            ].map(
              ([title, body]) =>
                body && (
                  <Reveal key={title} className="glass rounded-3xl p-7 sm:p-10">
                    <h2 className="h3">{title}</h2>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-cream sm:text-lg">{body}</p>
                  </Reveal>
                ),
            )}
          </div>
        </Container>
      </section>

      {project.media && project.media.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <ProjectGallery media={project.media} title={project.title} />
          </Container>
        </section>
      )}

      {project.beforeAfter && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <Reveal>
              <h2 className="h2 mb-10">Before and after</h2>
              <BeforeAfter {...project.beforeAfter} />
            </Reveal>
          </Container>
        </section>
      )}

      {project.focus.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <Container>
            <h2 className="h2">{project.concept ? "What we'd measure" : "Highlights"}</h2>
            <ul className="panes mt-10" data-cols="3">
              {project.focus.map((f, i) => (
                <Reveal as="li" key={f} delay={i * 100} className="glass h3 rounded-3xl p-8">{f}</Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {next.slug !== project.slug && <Container><NextProject project={next} /></Container>}

      <CtaBand />
    </>
  );
}
