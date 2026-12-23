import type { Metadata } from "next";
import { GhostButton, PrimaryButton } from "@/components/Buttons";
import { CtaBand } from "@/components/CtaBand";
import { MouseQ } from "@/components/Logo";
import { ProjectCard } from "@/components/ProjectCard";
import { EyeGlyph } from "@/components/EyeGlyph";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { ServicesVision } from "@/components/ServicesVision";
import { StatusTicker } from "@/components/StatusTicker";
import { BriefBuilder } from "@/components/BriefBuilder";
import { CountUp } from "@/components/CountUp";
import { RotatingWord } from "@/components/RotatingWord";
import { ThreadEye } from "@/components/ThreadEye";
import { WorkStrip } from "@/components/WorkStrip";
import { getProjects } from "@/lib/projects";
import { ClientLogos, Reviews } from "@/components/Trust";
import { getContent } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      {/* One set of threads for the hero and the services: it stays with the screen, above the page on phones
          (where the services slide under the eye) and behind the words on computers. */}
      <div data-journey className="relative">
        <div className="pointer-events-none sticky top-0 z-20 -mb-[100lvh] h-lvh lg:z-0">
          <ThreadEye travel />
        </div>
        <div className="relative lg:z-10">
          <Hero />
          <Marquee />
          <ClientLogos />
          <Services />
        </div>
      </div>
      <Stats />
      <Work />
      <WorkStrip />
      <Reviews />
      <Process />
      <Brief />
      <CtaBand />
    </>
  );
}

async function Hero() {
  const { home, services } = await getContent();
  return (
    <section className="relative overflow-hidden pb-10 pt-[4.5rem] max-lg:pt-28">
      {home.video && (
        <>
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={home.video.url}
            poster={home.poster?.url}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          {/* light wash so the headline stays readable over footage */}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/30" />
        </>
      )}

      <Container className="relative flex min-h-[calc(100svh-7rem)] flex-col">
        {/* where the thread eye sits: under the words on phones, beside them on computers */}
        {!home.video && (
          <div
            data-eye
            className="order-2 mx-auto mt-10 aspect-square w-[92vw] max-w-[560px] shrink-0 lg:absolute lg:right-[calc(2.5vw-clamp(0px,(100vw-80rem)/2,20rem))] lg:top-[calc(50%-1.75rem)] lg:mt-0 lg:w-[min(49vw,78svh,800px)] lg:max-w-none lg:-translate-y-1/2"
          />
        )}
        <div className="relative lg:my-auto lg:w-[50%]">
          <StatusTicker items={[...services.map((s) => s.status + "..."), "Building brands..."]} />

          <h1 className="mt-6 font-display text-[11.3vw] font-medium leading-[1] text-fg sm:text-7xl lg:text-[min(5vw,12svh,90px)]">
            <span className="lg:whitespace-nowrap">{home.line1}</span>
            <br />
            {home.line2} <RotatingWord words={home.words} className="text-gradient pr-[0.06em]" />
          </h1>

          <p className="mt-7 max-w-md text-base leading-relaxed text-muted sm:text-lg">{home.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <PrimaryButton href="/contact">Start a project</PrimaryButton>
            <GhostButton href="/work">See our work</GhostButton>
          </div>
        </div>

        <div className="order-3 relative mt-10 flex items-center gap-8 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          <span>{site.tagline}</span>
          <a href="#services" className="hidden items-center gap-3 transition-colors hover:text-fg sm:flex">
            Scroll
            <MouseQ className="h-5 w-4 text-bronze" />
          </a>
        </div>
      </Container>
    </section>
  );
}

function Marquee() {
  const words = ["Branding", "Performance Marketing", "Content", "Websites", "E-commerce", "Brand Films", "Product Shoots", "AI Imagery", "Social Media", "Dashboards"];
  const row = [...words, ...words];
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-line bg-surface py-5 lg:bg-surface/70">
      <div className="animate-marquee flex w-max gap-10">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl text-fg/70 sm:text-2xl">
            {w}
            <EyeGlyph className="h-4 w-6 text-bronze" delay={-(i * 1.7) % 6} />
          </span>
        ))}
      </div>
    </div>
  );
}

async function Services() {
  const { services } = await getContent();
  return (
    <section id="services" className="scroll-mt-20 pt-24 sm:pt-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="What we do"
            title={
              <>
                Six disciplines.
                <br />
                One team.
              </>
            }
            intro="Most brands juggle a branding studio, a marketing agency, a content team, a web developer, a production house and a data analyst. We do all six, and they share one brief."
          />
          <Reveal>
            <GhostButton href="/services">All services</GhostButton>
          </Reveal>
        </div>
      </Container>
      <ServicesVision
        items={services.map(({ slug, number, title, status, short, deliverables, video }) => ({ slug, number, title, status, short, deliverables, video: video ?? null }))}
      />
    </section>
  );
}

async function Stats() {
  const { home } = await getContent();
  return (
    <section className="border-y border-line bg-surface py-20">
      <Container>
        <dl className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {home.stats.map((s, i) => (
            <Reveal key={i} delay={i * 80} className="focus-pull border-l border-line pl-6">
              <dd className="font-display text-3xl font-medium text-fg sm:text-6xl">
                <CountUp value={s.value} />
              </dd>
              <dt className="mt-3 max-w-[14rem] text-sm text-muted">{s.label}</dt>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}

async function Work() {
  const projects = await getProjects();
  const real = projects.some((p) => !p.concept);
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          {real ? (
            <SectionHeading eyebrow="Work" title="Selected projects." intro="A few of the projects we have designed for our clients." />
          ) : (
            <SectionHeading eyebrow="Concept work" title="How we would tackle it." intro="Sample briefs that show our approach. Client case studies are coming soon." />
          )}
          <Reveal>
            <GhostButton href="/work">{real ? "All work" : "All concepts"}</GhostButton>
          </Reveal>
        </div>
        <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2">
          {projects.slice(0, 4).map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 120} className={i % 2 === 1 ? "md:mt-24" : ""}>
              <ProjectCard project={p} index={i} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

async function Process() {
  const { home } = await getContent();
  return (
    <section className="relative overflow-hidden py-24 sm:py-32 lg:pt-40">
      {/* computers only: an eye peeking over the steps, looking down at them */}
      <ThreadEye mode="scroll" lift={-0.6} density={0.7} />
      <Container className="relative">
        <div data-eye className="absolute -top-24 right-10 hidden aspect-square w-[440px] lg:block" />
        <SectionHeading eyebrow="How we work" title="A clear process, no surprises." />
        <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:mt-44 lg:grid-cols-4">
          {home.steps.map((p, i) => (
            <Reveal as="li" key={p.step} delay={i * 100} className="spotlight relative rounded-2xl border border-line bg-bg p-7">
              <span className="font-mono text-sm text-bronze">{p.step}</span>
              <h3 className="mt-8 font-display text-xl text-fg">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p.text}</p>
              {i < home.steps.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 hidden h-px w-6 bg-bronze/50 lg:block" />}
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function Brief() {
  return (
    <section id="brief" className="scroll-mt-20 pb-8">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Build your brief"
              title={
                <>
                  Three taps.
                  <br />
                  One message.
                </>
              }
              intro="Tell us what you need, your budget and your timing. We turn it into a WhatsApp message you can send in one click."
            />
          </div>
          <Reveal className="lg:col-span-8">
            <BriefBuilder />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
