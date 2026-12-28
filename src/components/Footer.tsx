import Link from "next/link";
import { getContent } from "@/lib/content";
import { getProjects } from "@/lib/projects";
import { nav, services, site, whatsappLink } from "@/lib/site";
import { DubaiTime } from "./DubaiTime";
import { BrandMark } from "./Logo";
import { Container } from "./Section";

export async function Footer() {
  const [{ contact, socials }, projects] = await Promise.all([getContent(), getProjects()]);
  const works = projects.filter((p) => !p.concept || p.label).slice(0, 6);
  const columns = [
    { title: "Studio", links: [...nav, { label: "Privacy policy", href: "/privacy" }] },
    { title: "Services", links: services.map((s) => ({ label: s.title, href: `/services/${s.slug}` })) },
    { title: "Work", links: works.map((w) => ({ label: w.concept ? w.title : w.client || w.title, href: `/work/${w.slug}` })) },
    { title: "Contact", links: [{ label: contact.email, href: `mailto:${contact.email}` }, { label: `WhatsApp ${contact.phone}`, href: whatsappLink(contact.whatsapp) }, ...socials.map((s) => ({ label: s.label, href: s.href }))] },
  ];
  return (
    <footer className="site-ui relative overflow-hidden">
      <Container>
        <div className="glass grid grid-cols-2 gap-x-6 gap-y-10 rounded-[2rem] p-7 text-sm sm:p-12 lg:grid-cols-4">
          {columns.filter((c) => c.links.length).map((c) => (
            <div key={c.title} className={`min-w-0 ${/Work|Contact/.test(c.title) ? "max-lg:col-span-2" : ""}`}>
              <h3 className="serif text-xl text-bronze">{c.title}</h3>
              <ul className={`mt-4 gap-x-6 gap-y-1 ${c.title === "Work" ? "grid max-lg:grid-cols-2" : "grid"}`}>
                {c.links.map((l) => (
                  <li key={l.label}><Link href={l.href} className="block break-words py-1 text-white/80 transition-colors hover:text-white">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
      <p aria-hidden="true" className="giant"><BrandMark className="h-[0.8em] w-auto" />tecviziq</p>
      <div className="relative bg-blush">
        <Container className="flex flex-wrap justify-between gap-x-8 gap-y-1 pb-24 pt-5 text-xs text-white/80 sm:pb-7 sm:pe-28! sm:pt-7 min-[1700px]:pe-0!">
          <p>© 2026 {site.name}</p>
          <DubaiTime />
        </Container>
      </div>
    </footer>
  );
}
