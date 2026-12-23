import type { ReactNode } from "react";
import { Container, Eyebrow } from "./Section";
import { ThreadEye } from "./ThreadEye";

/** Shorter hero used on inner pages. The thread eye sits beside the words, and rises below them on phones. */
export function PageHero({ eyebrow, title, intro, children, eye = true, lift = 0, shape = "t" }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode; eye?: boolean; lift?: number; shape?: string }) {
  return (
    <section className={`relative overflow-hidden pt-36 sm:pt-44 ${eye ? "border-line pb-0 max-lg:border-b lg:pb-24" : "pb-16 sm:pb-20"}`}>
      {eye && <ThreadEye lift={lift} density={0.8} />}
      <Container className={`relative ${eye ? "lg:flex lg:min-h-[min(60svh,560px)] lg:flex-col lg:justify-center" : ""}`}>
        <div className={eye ? "lg:w-[56%]" : "max-w-5xl"}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-balance font-display text-[11vw] font-medium leading-[1.04] text-fg sm:text-6xl xl:text-7xl">{title}</h1>
          {intro && <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">{intro}</p>}
          {children}
        </div>
        {eye && (
          <div className="mt-12 h-[52vw] lg:mt-0 lg:h-auto">
            <div data-eye data-shape={shape} className="mx-auto aspect-square w-[88vw] lg:absolute lg:right-[calc(2.5vw-clamp(0px,(100vw-80rem)/2,7rem))] lg:top-1/2 lg:w-[min(43vw,600px)] lg:-translate-y-1/2" />
          </div>
        )}
      </Container>
    </section>
  );
}
