import type { ReactNode } from "react";
import { Container, Eyebrow } from "./Section";

/** Shorter hero used on inner pages. */
export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-40 sm:pb-24 sm:pt-48">
      <div aria-hidden="true" className="bg-grid absolute inset-0" />
      <div aria-hidden="true" className="animate-glow absolute -top-40 right-[-10%] h-[520px] w-[620px] rounded-full bg-burgundy/45 blur-[130px]" />
      <Container className="relative">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-5xl font-display text-4xl font-medium leading-[1.04] tracking-tight text-peach sm:text-7xl">{title}</h1>
        {intro && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>}
        {children}
      </Container>
    </section>
  );
}
