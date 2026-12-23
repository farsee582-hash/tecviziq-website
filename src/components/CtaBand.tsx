import { getContent } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { GhostButton, PrimaryButton, WhatsAppIcon } from "./Buttons";
import { Container } from "./Section";
import { ThreadEye } from "./ThreadEye";

export async function CtaBand({
  title = "Have a project in mind?",
  text = "Tell us what you're building. We reply within one working day with next steps and a rough budget.",
}: {
  title?: string;
  text?: string;
}) {
  const { contact } = await getContent();
  return (
    <section className="relative overflow-hidden pt-24 sm:pt-36">
        <ThreadEye mode="scroll" lift={0.7} density={0.8} />
        <Container className="relative text-center">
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
          {/* the eye rises from the bottom edge, looking up at the question */}
          <div className="mt-14 h-[62vw] sm:h-[min(44vw,520px)]">
            <div data-eye className="mx-auto aspect-square w-[92vw] max-w-none sm:w-[min(66vw,780px)] max-sm:-ml-[calc((92vw-100%)/2)]" />
          </div>
        </Container>
    </section>
  );
}
