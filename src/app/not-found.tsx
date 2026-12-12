import Link from "next/link";
import { Brackets } from "@/components/Brackets";
import { GhostButton, PrimaryButton } from "@/components/Buttons";
import { MouseQ } from "@/components/Logo";
import { Container } from "@/components/Section";
import { StatusTicker } from "@/components/StatusTicker";
import { services } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[90vh] items-center overflow-hidden pb-20 pt-32">
      <div aria-hidden="true" className="bg-grid absolute inset-0" />
      <div aria-hidden="true" className="animate-glow absolute left-1/3 top-1/4 h-[480px] w-[480px] rounded-full bg-blush blur-[140px]" />
      <Container className="relative">
        <div className="relative mx-auto max-w-3xl px-6 py-14 text-center sm:px-12">
          <Brackets size={22} className="absolute inset-0" />

          <div aria-hidden="true" className="flex items-center justify-center gap-[0.08em] font-display text-[28vw] font-semibold leading-none tracking-tighter text-fg/10 sm:text-[180px]">
            4
            <MouseQ className="animate-wiggle h-[0.78em] w-[0.6em] text-burgundy/70" />
            4
          </div>

          <div className="mt-6">
            <StatusTicker items={["Searching the archive...", "Checking the brief...", "Asking the editor...", "Page not found..."]} />
          </div>

          <h1 className="mt-6 font-display text-4xl text-fg sm:text-6xl">This page went off-brief.</h1>
          <p className="mx-auto mt-5 max-w-md text-muted">It doesn&apos;t exist, or it moved. Here&apos;s where you might have been heading.</p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <PrimaryButton href="/">Back home</PrimaryButton>
            <GhostButton href="/contact">Talk to us</GhostButton>
          </div>

          <ul className="mt-12 flex flex-wrap justify-center gap-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="block rounded-full border border-line px-4 py-2 text-sm text-cream/80 transition-colors hover:border-bronze hover:text-fg">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
