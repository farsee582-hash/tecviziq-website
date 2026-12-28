import { getContent } from "@/lib/content";
import { whatsappLink } from "@/lib/site";
import { GhostButton, PrimaryButton, WhatsAppIcon } from "./Buttons";
import { Reveal } from "./Reveal";
import { Container } from "./Section";

export async function CtaBand({
  title = "Have a project in mind?",
  text = "Tell us what you're building. We reply within one working day with next steps and a rough budget.",
}: {
  title?: string;
  text?: string;
}) {
  const { contact } = await getContent();
  return (
    <section className="py-24 sm:py-36">
      <Container>
        <Reveal className="glass relative overflow-hidden rounded-[2rem] px-6 py-16 sm:px-14 sm:py-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/mark.webp" alt="" loading="lazy" className="drift absolute -top-10 right-[4%] h-[130%] w-auto opacity-25 sm:opacity-90" />
          <div className="relative max-w-2xl">
            <h2 className="h2 text-balance">{title}</h2>
            <p className="mt-6 max-w-md leading-relaxed text-cream">{text}</p>
            <div className="mt-9 flex flex-wrap gap-3">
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
