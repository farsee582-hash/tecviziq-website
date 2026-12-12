import { PrimaryButton } from "@/components/Buttons";
import { Container } from "@/components/Section";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden pt-24">
      <div aria-hidden="true" className="bg-grid absolute inset-0" />
      <Container className="relative text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-bronze">Error 404</p>
        <h1 className="mt-6 font-display text-6xl text-peach sm:text-8xl">Lost the signal.</h1>
        <p className="mx-auto mt-6 max-w-md text-muted">This page doesn&apos;t exist, or it moved.</p>
        <div className="mt-10 flex justify-center">
          <PrimaryButton href="/">Back home</PrimaryButton>
        </div>
      </Container>
    </section>
  );
}
