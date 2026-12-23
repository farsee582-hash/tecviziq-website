import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Section";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Tecviziq handles the details you share with us.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { privacy, contact } = await getContent();
  return (
    <>
      <PageHero eye={false} eyebrow="Privacy" title="Privacy policy" intro="How we handle the details you share with us." />
      <section className="pb-24 sm:pb-32">
        <Container>
          <div className="max-w-2xl space-y-12">
            {privacy.map((p, i) => (
              <section key={i}>
                <h2 className="font-display text-xl font-medium text-fg sm:text-2xl">{p.title}</h2>
                <p className="mt-4 whitespace-pre-line break-words leading-relaxed text-cream/85">{p.text}</p>
              </section>
            ))}
            <p className="text-cream/85">
              Contact: <a href={`mailto:${contact.email}`} className="text-fg underline underline-offset-4 hover:text-burgundy">{contact.email}</a>
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
