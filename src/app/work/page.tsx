import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { projects } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies across performance marketing, content, websites and production.",
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title={
          <>
            Campaigns, content and sites that <span className="text-gradient">moved numbers.</span>
          </>
        }
        intro="A selection of projects across jewellery, real estate, retail and hospitality."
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
