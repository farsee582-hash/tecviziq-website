import { getContent } from "@/lib/content";
import { ProjectMedia } from "./ProjectMedia";
import { Reveal } from "./Reveal";
import { Container, SectionHeading } from "./Section";

/** Client logos from the admin panel. Hidden while there are none. */
export async function ClientLogos() {
  const { logos } = await getContent();
  if (!logos.length) return null;
  return (
    <section aria-label="Clients" className="border-b border-line py-12">
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8 sm:gap-x-16">
          {logos.map((l, i) => l.image && (
            <li key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.image.url} alt={l.name} width={l.image.width} height={l.image.height} loading="lazy" className="h-10 w-auto max-w-36 object-contain sm:h-12 sm:max-w-44" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Client reviews from the admin panel. Hidden while there are none. */
export async function Reviews() {
  const { reviews } = await getContent();
  if (!reviews.length) return null;
  return (
    <section className="border-t border-line bg-surface py-24 sm:py-32">
      <Container>
        <SectionHeading eyebrow="Reviews" title="What clients say." />
        <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal as="li" key={i} delay={(i % 3) * 80} className="rounded-2xl border border-line bg-bg p-7">
              <figure className="flex h-full flex-col justify-between gap-8">
                <blockquote className="whitespace-pre-line break-words leading-relaxed text-cream">“{r.quote}”</blockquote>
                <figcaption className="flex items-center gap-4">
                  {r.photo && (
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                      <ProjectMedia media={r.photo} alt="" fill />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-medium text-fg">{r.name}</span>
                    {r.company && <span className="block text-sm text-muted">{r.company}</span>}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
