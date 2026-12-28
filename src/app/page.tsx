import type { Metadata } from "next";
import Link from "next/link";
import { BriefBuilder } from "@/components/BriefBuilder";
import { GhostButton, PrimaryButton, WhatsAppIcon } from "@/components/Buttons";
import { HomeMotion } from "@/components/HomeMotion";
import { ProjectMedia } from "@/components/ProjectMedia";
import { Reveal } from "@/components/Reveal";
import { RotatingWord } from "@/components/RotatingWord";
import { Container, SectionHeading } from "@/components/Section";
import { Services } from "@/components/Services";
import { Showreel } from "@/components/Showreel";
import { ClientLogos, Reviews } from "@/components/Trust";
import { WorkCard } from "@/components/WorkCard";
import { getContent } from "@/lib/content";
import { getProjects } from "@/lib/projects";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const order = ["branding", "web-development", "digital-marketing", "content-creation", "production", "business-intelligence"];
// The six services are named in full only in the Services section. Elsewhere they appear as
// what a client wants (the strip) and what they receive (the giant list).
const wants: Record<string, string> = { branding: "Look the part", "web-development": "Sell online", "digital-marketing": "Get more leads", "content-creation": "Stay in the feed", production: "Tell your story", "business-intelligence": "Know your numbers" };
const results: Record<string, string> = { branding: "Logos & packaging", "web-development": "Online stores", "digital-marketing": "Ad campaigns", "content-creation": "Posts & reels", production: "Brand films", "business-intelligence": "Live dashboards" };

const statement = "Good work starts with one clear brief. We plan it, make it and measure it, so nothing gets lost on the way.";

const faqs = [
  { q: "Can I hire you for just one thing?", a: "Yes. Start with a logo, a website or a single campaign, and add more later if you need it." },
  { q: "Who will I work with?", a: "One team from start to finish. The people who plan the work also make it, so nothing gets lost between agencies." },
  { q: "Do you work with clients outside the UAE?", a: "Yes. We are based in the UAE and can run a project online, wherever you are." },
  { q: "How does a project start?", a: "Send us a WhatsApp message or build a short brief on this page. We learn your business, agree on what success looks like, then send you a plan." },
  { q: "How much does a project cost?", a: "It depends on what you need. Tell us your goal, budget and timing, and we will prepare a proposal for you." },
  { q: "How long does it take?", a: "Every plan comes with a timeline, agreed with you before any work begins." },
];

const delay = (d: string) => ({ "--d": d }) as React.CSSProperties;

export default async function Home() {
  const [{ home, services, about, contact }, projects] = await Promise.all([getContent(), getProjects()]);
  const real = projects.filter((p) => !p.concept || p.label);
  const works = (real.length ? real : projects).slice(0, 6);
  const list = order.flatMap((slug) => services.filter((s) => s.slug === slug)).map((s) => ({ slug: s.slug, title: s.title.replace("E-c", "E\u2011c"), short: s.short, video: s.video ?? null }));

  return (
    <div data-home>
      <HomeMotion />

      {/* opening: the mark turns from one angle to the next */}
      <section className="relative flex min-h-svh items-end overflow-hidden">
        <video data-hero className="hero-film" preload="auto" autoPlay muted loop playsInline aria-hidden="true">
          <source src="/media/hero-angles.mp4" type="video/mp4" media="(min-width: 768px)" />
          <source src="/media/hero-angles-phone.mp4" type="video/mp4" />
        </video>
        <Container className="relative flex flex-col gap-8 pb-28 sm:gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="h1">
              <span className="rise"><span style={delay("0.25s")}>{home.line1}</span></span>
              <span className="rise"><span style={delay("0.4s")}>{home.line2} <RotatingWord words={home.words} className="text-gradient pr-[0.06em]" /></span></span>
            </h1>
            <div className="fade mt-8 flex flex-wrap gap-2 sm:gap-3" style={delay("0.8s")}>
              <PrimaryButton href="/contact">Start a project</PrimaryButton>
              <GhostButton href="/work">See our work</GhostButton>
            </div>
          </div>
          <p className="fade max-w-[23rem] text-sm leading-relaxed text-white/85 lg:rounded-2xl lg:border lg:border-white/15 lg:bg-[#0b0b16]/65 lg:p-5 lg:backdrop-blur-xl" style={delay("1s")}>{home.intro}</p>
        </Container>
      </section>

      <Container>
        <ul className="cells glass" aria-label="What brings you here?">
          {list.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{wants[s.slug] ?? s.title}</Link></li>)}
        </ul>
      </Container>
      <ClientLogos />

      {/* statement, lit word by word */}
      <section data-words className="relative h-[210svh]">
        <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-stone src="/media/stone.webp" alt="" className="absolute left-1/2 top-1/2 w-[min(120vw,860px)] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-60" />
          <p className="h2 relative mx-6 max-w-[21em] text-balance text-center">
            {statement.split(" ").map((w, i) => <span key={i} data-w>{w} </span>)}
          </p>
        </div>
      </section>

      {/* a showreel uploaded in the admin panel is used instead of ours */}
      <section id="showreel" data-grow className="relative scroll-mt-24 px-3 sm:px-6">
        <Showreel src={home.video?.url ?? "/media/showreel.mp4"} small={home.video ? undefined : "/media/showreel-phone.mp4"} poster={home.video ? home.poster?.url ?? "" : "/media/showreel.webp"} />
      </section>

      <section className="relative overflow-hidden py-40 sm:py-60">
        <div aria-hidden="true" className="pass">
          {[0, 1].map((k) => <span key={k}>Think · Design · Build · Film · Launch · Measure ·&nbsp;</span>)}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-float src="/media/mark.webp" alt="" loading="lazy" className="absolute left-1/2 top-1/2 h-[380px] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 sm:h-[520px]" />
      </section>

      <section id="services" className="scroll-mt-24 pb-28 sm:pb-40">
        <Container>
          <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-14 lg:flex-row lg:items-end">
            <h2 className="h2">Six disciplines.<br />One team.</h2>
            <p className="max-w-[21rem] text-sm leading-relaxed text-white/70">Pick one, or combine a few.</p>
          </div>
          <Services items={list} />
        </Container>
      </section>

      {/* work, sideways, while the page turns from black to the brand colour */}
      <div data-tint>
        <section data-side className="relative">
          <div className="side">
            <div data-track className="track">
              <div className="side-intro">
                <h2 className="h2">Work you<br />can look at.</h2>
                <p className="mt-6 max-w-[19rem] text-sm leading-relaxed text-white/75">Brands, stores, packaging and dashboards, from the first sketch to the finished thing.</p>
              </div>
              {works.map((p) => (
                <WorkCard key={p.slug} slug={p.slug} name={p.concept ? p.title : p.client || p.title} tag={p.concept ? p.label ?? "Concept" : p.category} summary={p.summary} pictures={[p.cover, ...(p.media ?? [])].flatMap((m) => (m && m.type === "image" ? [m.url] : [])).filter((u, i, a) => a.indexOf(u) === i).slice(0, 3)} />
              ))}
            </div>
          </div>
        </section>

        <section data-caps className="relative h-[230svh]">
          <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-engrave src="/media/engraving.webp" alt="" loading="lazy" className="absolute h-[92svh] w-auto max-w-none opacity-0" />
            <ul className="relative text-center">
              {list.map((s) => (
                <li key={s.slug} data-c><Link href={`/services/${s.slug}`} className="caps">{results[s.slug] ?? s.title}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="pt-28 sm:pt-40">
        <Container>
          <SectionHeading title={<>A clear process,<br />no surprises.</>} center />
          <ol className="panes mt-14 sm:mt-20" data-cols="4">
            {home.steps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 90} className="glass spotlight rounded-3xl p-7">
                <span className="text-sm text-bronze">{s.step}</span>
                <h3 className="h3 mt-8 lg:mt-20">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          {home.stats.length > 0 && (
            <dl className="glass mt-4 grid grid-cols-2 gap-8 rounded-3xl p-8 lg:grid-cols-4">
              {home.stats.map((s, i) => (
                <div key={i} className="flex flex-col-reverse justify-end gap-2"><dt className="text-sm text-muted">{s.label}</dt><dd className="h2">{s.value}</dd></div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      <Reviews />

      <section id="brief" className="scroll-mt-24 py-28 sm:py-40">
        <Container className="grid gap-12 lg:grid-cols-[22rem_1fr] lg:items-center lg:gap-20">
          <SectionHeading title={<>Three taps.<br />One message.</>} intro="Tell us what you need, your budget and your timing. We turn it into a WhatsApp message you can send in one click." />
          <Reveal><BriefBuilder /></Reveal>
        </Container>
      </section>

      <section className="pb-28 sm:pb-40">
        <Container className="grid gap-12 lg:grid-cols-[22rem_1fr] lg:gap-20">
          <div>
            <h2 className="h2">What people<br />often ask</h2>
            <div className="glass mt-10 rounded-3xl p-7 text-center max-lg:hidden">
              {about.portrait && <span className="relative mx-auto block h-24 w-24 overflow-hidden rounded-full"><ProjectMedia media={about.portrait} alt={about.name} fill className="object-top" /></span>}
              <p className="h3 mt-5">{about.name}</p>
              <p className="mt-1 text-sm text-muted">{about.role}</p>
              <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center justify-center gap-2.5 rounded-full bg-white py-3.5 text-sm font-medium text-bg transition-colors hover:bg-[#c9c8ff]"><WhatsAppIcon /> Send a message</a>
            </div>
          </div>
          <div className="space-y-3 self-start">
            {faqs.map((f) => (
              <details key={f.q} className="faq glass">
                <summary>{f.q}<span aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
