import type { Metadata } from "next";
import { Brackets } from "@/components/Brackets";
import { WhatsAppIcon } from "@/components/Buttons";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Container } from "@/components/Section";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with Tecviziq. Message us on WhatsApp or send a brief.",
};

export default function ContactPage() {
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
            <Reveal className="grain relative overflow-hidden rounded-3xl border border-line bg-ink-2 p-8">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-burgundy/60 blur-[80px]" />
              <Brackets className="absolute inset-4" />
              <div className="relative space-y-8">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">WhatsApp</p>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-display text-xl text-peach hover:text-white">
                    <WhatsAppIcon className="h-5 w-5" /> {site.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Email</p>
                  <a href={`mailto:${site.email}`} className="mt-2 block font-display text-xl text-peach hover:text-white">
                    {site.email}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Studio</p>
                  <p className="mt-2 text-cream">{site.location}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Hours</p>
                  <p className="mt-2 text-cream">Mon–Sat, 9:00–19:00 GST</p>
                </div>
              </div>
            </Reveal>
          </aside>
        </Container>
      </section>
    </>
  );
}
