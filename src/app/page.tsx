import type { Metadata } from "next";
import Link from "next/link";
import { Brackets } from "@/components/Brackets";
import { GhostButton, PrimaryButton } from "@/components/Buttons";
import { HeroCanvas } from "@/components/HeroCanvas";
import { CtaBand } from "@/components/CtaBand";
import { MouseQ } from "@/components/Logo";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { StatusTicker } from "@/components/StatusTicker";
import { BriefBuilder } from "@/components/BriefBuilder";
import { CountUp } from "@/components/CountUp";
import { HoverVideo } from "@/components/HoverVideo";
import { RotatingWord } from "@/components/RotatingWord";
import { WorkStrip } from "@/components/WorkStrip";
import { getProjects } from "@/lib/projects";
import { ClientLogos, Reviews } from "@/components/Trust";
import { getContent } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <ClientLogos />
      <Services />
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
    <section className="grain relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32">
      {home.video ? (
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
      ) : (
        <HeroCanvas className="absolute inset-0 h-full w-full" />
      )}
      <div aria-hidden="true" className="bg-grid absolute inset-0" />
      <div aria-hidden="true" className="animate-glow absolute left-[8%] top-[12%] h-[560px] w-[560px] rounded-full bg-blush blur-[140px]" />
      <div aria-hidden="true" className="animate-glow absolute bottom-[-10%] right-[2%] h-[420px] w-[520px] rounded-full bg-bronze/15 blur-[140px] [animation-delay:-4s]" />

      <Container className="relative">
        <div className="relative mx-auto max-w-6xl px-2 py-10 sm:px-10 sm:py-16">
          <Brackets size={26} className="absolute inset-0 hidden sm:block" />

          <StatusTicker items={[...services.map((s) => s.status + "..."), "Building brands..."]} />

          <h1 className="mt-8 font-display text-[13vw] font-medium leading-[0.95] tracking-tighter text-fg sm:text-7xl lg:text-[104px]">
            {home.line1}
            <br />
            {home.line2} <RotatingWord words={home.words} className="text-gradient" />
          </h1>

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <p className="max-w-xl text-lg leading-relaxed text-muted lg:col-span-7">
              {home.intro}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <PrimaryButton href="/contact">Start a project</PrimaryButton>
              <GhostButton href="/work">See our work</GhostButton>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between px-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted sm:px-10">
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
    <div aria-hidden="true" className="overflow-hidden border-y border-line bg-surface py-5">
      <div className="animate-marquee flex w-max gap-10">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl text-fg/70 sm:text-2xl">
            {w}
            <span className="h-2 w-2 rotate-45 bg-bronze" />
          </span>
        ))}
      </div>
    </div>
  );
}

async function Services() {
  const { services } = await getContent();
  return (
    <section id="services" className="scroll-mt-20 py-24 sm:py-32">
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

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={i * 80} className="bg-bg md:last:odd:col-span-2">
              <Link href={`/services/${s.slug}`} className="spotlight group relative flex h-full flex-col overflow-hidden p-8 transition-colors duration-500 hover:bg-surface-2 sm:p-12">
                {s.video && (
                  // -z-10 keeps the clip behind the card text (the card is its own stacking context)
                  <div aria-hidden="true" className="absolute inset-0 -z-10">
                    <HoverVideo src={s.video} />
                    <div className="pointer-events-none absolute inset-0 bg-bg/75 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                  </div>
                )}
                <Brackets className="absolute inset-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="flex items-start justify-between">
                  <span className="font-mono text-sm text-bronze">{s.number}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    {s.status}...
                  </span>
                </div>
                <h3 className="mt-12 font-display text-2xl text-fg sm:text-4xl">{s.title}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-muted">{s.short}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {s.deliverables.slice(0, 3).map((d) => (
                    <li key={d} className="rounded-full border border-line px-3 py-1 text-xs text-cream/80">
                      {d}
                    </li>
                  ))}
                </ul>
                <span className="mt-10 inline-flex items-center gap-2 text-sm text-fg">
                  Explore
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" aria-hidden="true">
                    <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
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
            <Reveal key={i} delay={i * 80} className="border-l border-line pl-6">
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
            <SectionHeading eyebrow="Work" title="Selected projects." intro="Recent work across branding, marketing, content, websites, film and data." />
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
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden="true" className="absolute right-[-15%] top-1/3 h-[480px] w-[480px] rounded-full bg-blush/80 blur-[140px]" />
      <Container className="relative">
        <SectionHeading eyebrow="How we work" title="A clear process, no surprises." />
        <ol className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {home.steps.map((p, i) => (
            <Reveal as="li" key={p.step} delay={i * 100} className="spotlight relative rounded-2xl border border-line bg-surface/70 p-7 backdrop-blur">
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
              title="Three taps. One message."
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
