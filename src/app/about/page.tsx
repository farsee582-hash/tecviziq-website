import { Brackets } from "@/components/Brackets";
import { CtaBand } from "@/components/CtaBand";
import { MouseQ } from "@/components/Logo";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
import { ProjectMedia } from "@/components/ProjectMedia";
import { getContent, pageMetadata } from "@/lib/content";

export const generateMetadata = () => pageMetadata("about");

const values = [
  { title: "Technology", text: "We use the right tools, from ad platforms to AI imagery, to do more with every dirham of budget." },
  { title: "Vision", text: "Every campaign starts with a clear idea of the brand and how it should look, sound and feel." },
  { title: "Intelligence", text: "Decisions come from data. We track everything and tell you plainly what's working." },
];

export default async function AboutPage() {
  const { about, home } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            Marketers who can shoot. Designers who read <span className="text-gradient">dashboards.</span>
          </>
        }
        intro={about.intro}
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="grain relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-surface">
              {about.portrait ? (
                <ProjectMedia media={about.portrait} alt={`Portrait of ${about.name}`} fill eager />
              ) : (
                <>
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_20%,#2c2a7e33,transparent_60%),radial-gradient(70%_60%_at_80%_100%,#6b69e040,transparent_60%)]" />
                  <Brackets size={20} className="absolute inset-5" />
                  <MouseQ className="absolute left-1/2 top-1/2 h-32 w-24 -translate-x-1/2 -translate-y-1/2 text-burgundy/20" />
                  <p className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.25em] text-fg/70">Founder portrait</p>
                </>
              )}
            </div>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHeading eyebrow={about.role} title={about.name} />
            <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-cream/85">
              {about.bio.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-surface py-20">
        <Container>
          <dl className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
            {home.stats.map((s, i) => (
              <Reveal key={i} delay={i * 80} className="border-l border-line pl-6">
                <dd className="font-display text-4xl font-medium text-fg sm:text-5xl">{s.value}</dd>
                <dt className="mt-3 text-sm text-muted">{s.label}</dt>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <SectionHeading eyebrow="What we stand for" title="Technology. Vision. Intelligence." />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 100} className="relative rounded-2xl border border-line bg-surface p-8">
                <span className="font-mono text-sm text-bronze">0{i + 1}</span>
                <h3 className="mt-10 font-display text-2xl text-fg">{v.title}</h3>
                <p className="mt-4 leading-relaxed text-muted">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
