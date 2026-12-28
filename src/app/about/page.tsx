import { CtaBand } from "@/components/CtaBand";
import { BrandMark } from "@/components/Logo";
import { PageHero } from "@/components/PageHero";
import { ProjectMedia } from "@/components/ProjectMedia";
import { Reveal } from "@/components/Reveal";
import { Container, SectionHeading } from "@/components/Section";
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
      <PageHero art="mark" title="Marketers who can shoot. Designers who read dashboards." intro={about.intro} />

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading title="What guides our work" />
          <ul className="panes mt-12" data-cols="3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 100} className="glass spotlight rounded-3xl p-8 sm:p-10">
                <h3 className="h2">{v.title}</h3>
                <p className="mt-6 leading-relaxed text-white/80 lg:mt-24">{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {home.stats.length > 0 && (
        <Container>
          <dl className="glass grid grid-cols-2 gap-8 rounded-3xl p-8 lg:grid-cols-4">
            {home.stats.map((s, i) => (
              <div key={i} className="flex flex-col-reverse justify-end gap-2"><dt className="text-sm text-muted">{s.label}</dt><dd className="h2">{s.value}</dd></div>
            ))}
          </dl>
        </Container>
      )}

      <section className="pt-14 sm:pt-20">
        <Container>
          <Reveal className="glass grid gap-8 rounded-[2rem] p-3 sm:p-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-surface">
              {about.portrait ? (
                <ProjectMedia media={about.portrait} alt={`Portrait of ${about.name}`} fill />
              ) : (
                <BrandMark className="absolute left-1/2 top-1/2 h-40 w-auto -translate-x-1/2 -translate-y-1/2 text-white/15" />
              )}
            </div>
            <div className="px-4 pb-6 lg:self-center lg:py-10 lg:pe-14 lg:ps-0">
              <h2 className="h2">{about.name}</h2>
              <p className="mt-2 text-bronze">{about.role}</p>
              <div className="mt-8 max-w-2xl space-y-5 leading-relaxed text-cream sm:text-lg">
                {about.bio.split(/\n\s*\n/).map((p, i) => (
                  <p key={i} className="whitespace-pre-line">{p}</p>
                ))}
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
