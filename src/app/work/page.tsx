import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { pageMetadata } from "@/lib/content";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/site";

export const generateMetadata = () => pageMetadata("work");

export default async function WorkPage() {
  const projects = await getProjects();
  const real = projects.some((p) => !p.concept);
  const concepts = projects.some((p) => p.concept && !p.label);
  return (
    <>
      <PageHero
        art={<Covers items={projects.filter((p) => p.cover?.type === "image").slice(0, 3)} />}
        title={
          real ? (
            <>
              Projects we&apos;ve made.
            </>
          ) : (
            <>
              How we think about a brief.
            </>
          )
        }
        intro={
          !concepts
            ? "A selection of our work. Open one to see the challenge, our approach and the result."
            : real
            ? "Work across branding, performance marketing, content, websites, film and business intelligence. Anything marked Concept is a sample brief, not a client project."
            : "Concept projects showing how we approach briefs in jewellery, real estate, e-commerce and hospitality. Client case studies are on the way."
        }
      />
      <section className="pb-16">
        <Container>
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 2) * 120} className={i % 2 === 1 ? "md:translate-y-16" : ""}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand title="Your project could be next." />
    </>
  );
}

/** Three real covers, fanned out like sheets of glass. */
function Covers({ items }: { items: Project[] }) {
  if (!items.length) return null;
  return (
    <div className="relative mx-auto h-[70vw] max-h-[30rem] w-full max-w-[36rem] [perspective:1400px]">
      {items.map((p, i) => (
        <div key={p.slug} className="glass absolute aspect-[16/11] w-[68%] overflow-hidden rounded-2xl p-1.5 sm:rounded-3xl sm:p-2" style={{ left: `${i * 16}%`, top: `${8 + i * 21}%`, transform: "rotateY(-26deg) rotateX(9deg) rotateZ(3deg)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.cover!.url} alt="" className="h-full w-full rounded-xl object-cover sm:rounded-2xl" />
        </div>
      ))}
    </div>
  );
}
