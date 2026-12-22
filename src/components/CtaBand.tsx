import { getContent } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { Brackets } from "./Brackets";
import { GhostButton, PrimaryButton, WhatsAppIcon } from "./Buttons";
import { Container } from "./Section";
import { Reveal } from "./Reveal";

export async function CtaBand({
  title = "Have a project in mind?",
  text = "Tell us what you're building. We reply within one working day with next steps and a rough budget.",
}: {
  title?: string;
  text?: string;
}) {
  const { contact } = await getContent();
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <Reveal className="spotlight grain relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-16 text-center sm:px-16 sm:py-24">
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blush blur-[120px]" />
          <Brackets size={22} className="absolute inset-5" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze">{site.tagline}</p>
            <h2 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-tight text-fg sm:text-6xl">
              {title}
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-muted">{text}</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <PrimaryButton href={whatsappLink(contact.whatsapp)} external>
                <WhatsAppIcon /> Chat on WhatsApp
              </PrimaryButton>
              <GhostButton href="/contact">Send a brief</GhostButton>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
