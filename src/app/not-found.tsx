import Link from "next/link";
import { GhostButton, PrimaryButton } from "@/components/Buttons";
import { Container } from "@/components/Section";
import { services } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="flex min-h-svh items-center pb-32 pt-28">
      <Container>
        <div className="glass relative overflow-hidden rounded-[2rem] px-5 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden="true" className="flex items-center justify-center text-[34vw] font-light leading-none tracking-tighter text-white/90 sm:text-[230px]">
            4
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/mark.webp" alt="" className="drift mx-[0.04em] h-[0.92em] w-auto" />
            4
          </div>
          <h1 className="h2 mt-6">This page went <span className="whitespace-nowrap">off-brief.</span></h1>
          <p className="mx-auto mt-5 max-w-md text-cream">It doesn&apos;t exist, or it moved. Here&apos;s where you might have been heading.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <PrimaryButton href="/">Back home</PrimaryButton>
            <GhostButton href="/contact">Talk to us</GhostButton>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="block rounded-full border border-white/15 px-4 py-2.5 text-sm text-white/80 transition-colors hover:border-bronze hover:text-white">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
