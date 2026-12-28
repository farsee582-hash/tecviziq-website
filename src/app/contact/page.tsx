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
  const rows = [
    { label: "Email", node: <a href={`mailto:${contact.email}`} className="break-words transition-colors hover:text-bronze">{contact.email}</a> },
    { label: "Studio", node: contact.location },
    { label: "Hours", node: contact.hours },
  ];
  return (
    <>
      <PageHero art="contact" title="Let's build something worth watching." intro="Share a few details and we'll come back within one working day with next steps." />
      <section className="pb-24 sm:pb-32">
        <Container className="grid items-start gap-5 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <Reveal>
            <ContactForm />
          </Reveal>
          <Reveal delay={100} className="glass rounded-[2rem] p-7 sm:p-9 lg:sticky lg:top-24">
            <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl bg-white p-4 text-bg transition-colors hover:bg-[#c9c8ff]">
              <WhatsAppIcon className="h-7 w-7" />
              <span><span className="block text-sm">WhatsApp</span><span className="block text-lg font-medium">{contact.phone}</span></span>
            </a>
            <dl className="mt-3 divide-y divide-white/10">
              {rows.map((r) => r.node && (
                <div key={r.label} className="py-5 last:pb-0">
                  <dt className="text-sm text-muted">{r.label}</dt>
                  <dd className="mt-1 text-lg font-light text-white">{r.node}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
