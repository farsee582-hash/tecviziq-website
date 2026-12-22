import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { pageMetadata } from "@/lib/content";
import { getProjects } from "@/lib/projects";

export const generateMetadata = () => pageMetadata("work");

export default async function WorkPage() {
  const projects = await getProjects();
  const real = projects.some((p) => !p.concept);
  const concepts = projects.some((p) => p.concept);
  return (
    <>
      <PageHero
        eyebrow="Work"
        title={
          real ? (
            <>
              Projects we&apos;ve <span className="text-gradient">made.</span>
            </>
          ) : (
            <>
              How we think about <span className="text-gradient">a brief.</span>
            </>
          )
        }
        intro={
          !concepts
            ? "A selection of projects we have designed for our clients. Open one to see the challenge, our approach and the finished work."
            : real
            ? "Work across branding, performance marketing, content, websites, film and business intelligence. Anything marked Concept is a sample brief, not a client project."
            : "Concept projects showing how we approach briefs in jewellery, real estate, e-commerce and hospitality. Client case studies are on the way."
        }
      />
      <section className="pb-12">
        <Container>
          <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 2) * 120} className={i % 2 === 1 ? "md:mt-24" : ""}>
                <ProjectCard project={p} index={i} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      <CtaBand title="Your project could be next." />
    </>
  );
}
