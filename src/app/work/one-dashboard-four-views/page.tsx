import type { Metadata } from "next";
import Link from "next/link";
import { BiStage } from "@/components/BiStage";
import { CtaBand } from "@/components/CtaBand";
import { NextProject } from "@/components/NextProject";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { getProjects } from "@/lib/projects";
import { biProject as project } from "@/lib/site";

const { title } = project;
const description = "An interactive business intelligence demo: the same sales numbers, rearranged for each person who needs them.";

export const metadata: Metadata = { title, description, alternates: { canonical: `/work/${project.slug}` }, openGraph: { title, description, images: [project.cover!.url] } };

const sources = ["CRM", "Excel sheets", "Sales targets"];
const people = ["Vice President", "Regional Manager", "Team", "Account Manager"];
const y = (i: number, n: number) => ((i + 0.5) / n) * 320;

export default async function BiProject() {
  const projects = await getProjects();
  const next = projects[(projects.findIndex((p) => p.slug === project.slug) + 1) % projects.length];
  return (
    <>
      <section className="pb-20 pt-32 sm:pt-36">
        <Container>
          <Link href="/work" className="glass glass-link inline-block rounded-full px-5 py-2.5 text-sm text-white">← All work</Link>
          <div className="mt-10 grid items-end gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] lg:gap-16">
            <h1 className="h1 text-balance">{title}</h1>
            <p className="max-w-md leading-relaxed text-muted">
              An interactive demo, based on a sales dashboard designed by Junaise PT. The company, people and numbers here are invented. Pick who is looking.
            </p>
          </div>
          <div className="glass mt-10 rounded-[2rem] p-5 sm:p-10">
            <BiStage />
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-28">
        <Container>
          <dl className="glass grid grid-cols-2 gap-6 rounded-3xl p-6 text-sm sm:grid-cols-4 sm:p-8">
            {[["Project type", project.label], ["BI design", "Junaise PT"], ["Service", project.category], ["Year", project.year]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="mt-1 text-base text-fg">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {[["The challenge", project.challenge], ["Our approach", project.approach]].map(([heading, body]) => (
              <Reveal key={heading} className="glass rounded-3xl p-7 sm:p-10">
                <h2 className="h3">{heading}</h2>
                <p className="mt-4 max-w-xl leading-relaxed text-cream sm:text-lg">{body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <Reveal>
            <h2 className="h2 max-w-3xl text-balance">Everyone reads from the same source</h2>
            <p className="mt-6 max-w-xl leading-relaxed text-muted sm:text-lg">
              We join your files once and agree what each number means. After that, two people in the same meeting can&apos;t arrive with two different totals.
            </p>
          </Reveal>
          <Reveal className="glass mt-12 grid h-[380px] grid-cols-[auto_1fr_auto_1fr_auto] items-stretch gap-2 rounded-[2rem] px-4 py-8 text-[13px] sm:px-10 font-medium text-fg sm:gap-5 sm:text-lg">
            <ul className="grid text-right" style={{ gridTemplateRows: `repeat(${sources.length}, 1fr)` }}>
              {sources.map((s) => <li key={s} className="max-w-16 self-center leading-tight sm:max-w-none">{s}</li>)}
            </ul>
            <Threads from={sources.length} to={0} />
            <p className="max-w-20 self-center text-center leading-tight text-bronze sm:max-w-none">One checked model</p>
            <Threads from={0} to={people.length} />
            <ul className="grid" style={{ gridTemplateRows: `repeat(${people.length}, 1fr)` }}>
              {people.map((s) => <li key={s} className="max-w-20 self-center leading-tight sm:max-w-none">{s}</li>)}
            </ul>
          </Reveal>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <Reveal className="grid gap-6 lg:grid-cols-2 lg:gap-16">
            <h2 className="h2 text-balance">BI experience from inside GAC</h2>
            <p className="max-w-xl leading-relaxed text-cream sm:text-lg">
              Junaise PT, who designed the dashboard behind this demo, has worked in business intelligence for GAC, the global shipping and logistics group. Nothing on this page is GAC data.
            </p>
          </Reveal>
        </Container>
      </section>

      <Container className="pt-14"><NextProject project={next} /></Container>

      <CtaBand title="Want to see your numbers like this?" text="Send us one spreadsheet you are tired of reading. We'll tell you what it could show you." />
    </>
  );
}

/** Bundles of threads running into, or out of, the middle. */
function Threads({ from, to }: { from: number; to: number }) {
  const n = from || to;
  return (
    <svg viewBox="0 0 200 320" preserveAspectRatio="none" className="h-full w-full" fill="none" aria-hidden="true">
      {Array.from({ length: n }, (_, i) =>
        Array.from({ length: 7 }, (_, k) => {
          const outer = y(i, n) + (k - 3) * 5;
          const inner = 160 + (k - 3) * 1.5 + (i - (n - 1) / 2) * 5;
          const [a, b] = from ? [outer, inner] : [inner, outer];
          return <path key={`${i}-${k}`} d={`M0 ${a}C100 ${a} 100 ${b} 200 ${b}`} stroke={k % 3 ? "#8a87ff" : "#ffffff"} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" />;
        }),
      )}
    </svg>
  );
}
