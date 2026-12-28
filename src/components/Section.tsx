import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function SectionHeading({ title, intro, center = false }: { title: ReactNode; intro?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <h2 className="h2 text-balance">{title}</h2>
      {intro && <p className={`mt-6 max-w-xl leading-relaxed text-muted ${center ? "mx-auto" : ""}`}>{intro}</p>}
    </Reveal>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`wrap ${className}`}>{children}</div>;
}
