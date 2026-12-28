import type { ReactNode } from "react";
import { Container } from "./Section";

/** Opening of the inner pages. `art` is the name of a 3D picture in /public/media, or anything else to show beside the words. */
export function PageHero({ title, intro, children, art }: { title: ReactNode; intro?: ReactNode; children?: ReactNode; art?: string | ReactNode }) {
  return (
    <section className={`relative overflow-hidden ${art ? "pb-16 pt-28 lg:pb-24" : "pb-14 pt-36 sm:pt-44"}`}>
      <Container className={art ? "grid items-center gap-x-10 gap-y-4 lg:min-h-[min(76svh,720px)] lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]" : ""}>
        {art && (
          <div className="pointer-events-none lg:order-2">
            {typeof art === "string" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/media/${art}.webp`} alt="" width={900} height={900} className="drift mx-auto -my-6 max-h-[320px] w-auto max-w-[78vw] lg:-my-12 lg:max-h-[min(78svh,720px)] lg:w-full lg:max-w-[640px] lg:object-contain" />
            ) : (
              art
            )}
          </div>
        )}
        <div className="relative">
          <h1 className="h1 max-w-4xl text-balance">
            <span className="rise"><span>{title}</span></span>
          </h1>
          {intro && <p className="fade mt-7 max-w-xl leading-relaxed text-cream sm:text-lg" style={{ "--d": "0.35s" } as React.CSSProperties}>{intro}</p>}
          {children && <div className="fade" style={{ "--d": "0.5s" } as React.CSSProperties}>{children}</div>}
        </div>
      </Container>
    </section>
  );
}
