import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { getContent, pageMetadata } from "@/lib/content";

export const generateMetadata = () => pageMetadata("services");

export default async function ServicesPage() {
  const { services } = await getContent();
  return (
    <>
      <PageHero art="stone" title="Everything your brand needs online." intro="Pick one service or combine several. Either way you get one team, one plan and one report." />
      <section>
        <Container>
          <ul className="grid gap-4 sm:gap-5 lg:grid-cols-12">
            {services.map((s, i) => (
              // wide, narrow, narrow, wide...
              <Reveal as="li" key={s.slug} delay={(i % 2) * 90} className={[0, 3].includes(i % 4) ? "lg:col-span-7" : "lg:col-span-5"}>
                <Link href={`/services/${s.slug}`} className="glass glass-link spotlight group relative flex h-full min-h-[29rem] flex-col justify-end overflow-hidden rounded-[2rem] p-6 sm:min-h-[36rem] sm:p-9">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/${s.slug}.webp`} alt="" loading="lazy" width={900} height={900} className="absolute -top-6 left-1/2 h-auto w-[19rem] -translate-x-1/2 transition-transform duration-1000 ease-out group-hover:rotate-3 group-hover:scale-110 sm:w-[26rem]" />
                  <span className="relative flex items-end justify-between gap-6">
                    <span>
                      <h2 className="h2 text-balance">{s.title.replace("E-c", "E\u2011c")}</h2>
                      <span className="mt-3 block max-w-md text-sm leading-relaxed text-white/75 sm:text-base">{s.short}</span>
                    </span>
                    <span className="glass-dark grid h-12 w-12 shrink-0 place-items-center rounded-full text-white transition-transform duration-500 group-hover:-rotate-45">
                      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
      <CtaBand title="Not sure where to start?" text="Tell us your goal and budget. We'll suggest the mix of services that gets you there fastest." />
    </>
  );
}
