import { Brackets } from "@/components/Brackets";
import { WhatsAppIcon } from "@/components/Buttons";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { getContent, pageMetadata } from "@/lib/content";
import { whatsappLink } from "@/lib/site";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const { contact } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s build something <span className="text-gradient">worth watching.</span>
          </>
        }
        intro="Share a few details and we'll come back within one working day with next steps."
      />
      <section className="pb-24 sm:pb-32">
        <Container className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <ContactForm />
          </Reveal>
          <aside className="lg:col-span-4 lg:col-start-9">
            <Reveal className="grain relative overflow-hidden rounded-3xl border border-line bg-surface p-8">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blush blur-[80px]" />
              <Brackets className="absolute inset-4" />
              <div className="relative space-y-8">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">WhatsApp</p>
                  <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-display text-xl text-fg hover:text-burgundy">
                    <WhatsAppIcon className="h-5 w-5" /> {contact.phone}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Email</p>
                  <a href={`mailto:${contact.email}`} className="mt-2 block break-words font-display text-xl text-fg hover:text-burgundy">
                    {contact.email}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Studio</p>
                  <p className="mt-2 text-cream">{contact.location}</p>
                </div>
                {contact.hours && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Hours</p>
                    <p className="mt-2 text-cream">{contact.hours}</p>
                  </div>
                )}
              </div>
            </Reveal>
          </aside>
        </Container>
      </section>
    </>
  );
}
