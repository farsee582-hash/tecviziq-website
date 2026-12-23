import type { Project, Service } from "./site";
import { basicReplyIntl } from "./vision-basic-intl";
import { langOf } from "./vision-lang";

type Reply = { text: string; suggestions: string[]; contact: boolean };
type Facts = {
  services: Service[];
  contact: { whatsapp: string; phone: string; email: string; location: string; hours: string };
  home: { steps: { title: string; text: string }[] };
  about: { name: string; role: string };
};

const SERVICE_WORDS: Record<string, RegExp> = {
  "digital-marketing": /\b(ads?|adverts?|advertis\w*|marketing|campaigns?|leads?|customers|sales|google|meta|facebook|roas|seo|ppc|performance)\b/i,
  "content-creation": /\b(content|social|posts?|captions?|carousels?|instagram|tiktok|scripts?|calendar)\b/i,
  "web-development": /\b(web\s?sites?|web|site|online store|e-?commerce|shopify|wordpress|landing|store|shop)\b/i,
  production: /\b(videos?|films?|shoot\w*|photos?|photograph\w*|reels?|production|3d|editing|commercials?)\b/i,
  "business-intelligence": /\b(bi|dashboards?|reports?|reporting|power ?bi|analytics|data|intelligence|excel)\b/i,
  branding: /\b(brand\w*|logos?|identity|packaging|guidelines|rebrand\w*)\b/i,
};

/**
 * Answers from the website text, used when the AI cannot be reached, so a visitor
 * always gets something useful and a way to reach the team.
 */
export function basicReply(message: string, { services, contact, home, about }: Facts, projects: Project[]): Reply {
  const lang = langOf(message);
  if (lang && lang !== "en") return basicReplyIntl(lang, message, services, contact, about.name, projects);

  const m = message.toLowerCase();
  const has = (r: RegExp) => r.test(m);
  const ways = `WhatsApp: [${contact.phone}](https://wa.me/${contact.whatsapp})\nEmail: [${contact.email}](mailto:${contact.email})`;
  const matched = services.filter((s) => SERVICE_WORDS[s.slug]?.test(m));

  if (has(/\b(price|prices|pricing|cost|costs|quote|budget|charge|charges|rates?|how much|packages?)\b/)) {
    return {
      text: `The price depends on what you need, so the team prepares a quote for each project${matched[0] ? `, including ${matched[0].title}` : ""}. Leave your details below with a line about your project and they will get back to you.`,
      suggestions: ["What services do you offer?", "How do you work?"],
      contact: true,
    };
  }
  if (matched.length) {
    const s = matched[0];
    const also = matched.slice(1, 3).map((x) => `[${x.title}](/services/${x.slug})`).join(" and ");
    return {
      text: `**${s.title}** looks like the right fit. ${s.short}\n${s.deliverables.slice(0, 4).map((d) => `- ${d}`).join("\n")}\n\nRead more on the [${s.title} page](/services/${s.slug}).${also ? ` You may also want ${also}.` : ""}`,
      suggestions: ["How do you work?", "Get a quote", "Show me your work"],
      contact: false,
    };
  }
  if (has(/\b(services?|offer|provide|what do you do|help)\b/)) {
    return {
      text: `Tecviziq covers these under one roof:\n${services.map((s) => `- [${s.title}](/services/${s.slug})`).join("\n")}\n\nWhat are you working on?`,
      suggestions: ["I need a website", "I need more leads", "I need a logo"],
      contact: false,
    };
  }
  if (has(/\b(process|steps?|how do you work|how it works|start|timeline|how long)\b/)) {
    return {
      text: `Every project runs in ${home.steps.length} steps:\n${home.steps.map((s) => `- **${s.title}**: ${s.text}`).join("\n")}\n\nThe timing depends on the project, and the team confirms it before work starts.`,
      suggestions: ["What services do you offer?", "Get a quote"],
      contact: false,
    };
  }
  if (has(/\b(work|portfolio|projects?|clients?|examples?|case stud\w+)\b/)) {
    const real = projects.filter((p) => !p.concept).slice(0, 4);
    return {
      text: real.length ? `Here is some recent work:\n${real.map((p) => `- [${p.client}](/work/${p.slug}): ${p.category}`).join("\n")}\n\nSee everything on the [Work page](/work).` : "You can see our projects on the [Work page](/work).",
      suggestions: ["What services do you offer?", "Get a quote"],
      contact: false,
    };
  }
  if (has(/\b(contact|call|phone|whatsapp|email|talk|speak|person|human|meeting|book|where|location|address|hours|open)\b/)) {
    return { text: `You can reach the team here:\n${ways}\n${[contact.location, contact.hours].filter(Boolean).join(" · ")}\n\nOr leave your details below and they will contact you.`, suggestions: ["What services do you offer?"], contact: true };
  }
  if (has(/\b(who|founder|owner|about|team|farseen)\b/)) {
    return { text: `Tecviziq is a digital studio founded by ${about.name}. The full story is on the [About page](/about).`, suggestions: ["What services do you offer?", "Show me your work"], contact: false };
  }
  if (has(/^\W*(hi|hello|hey|hai|salam|namaste|good (morning|afternoon|evening))\b/)) {
    return { text: "Hello! Tell me what you are working on and I will point you to the right service.", suggestions: ["What services do you offer?", "Show me your work", "Get a quote"], contact: false };
  }
  if (has(/\b(thanks|thank you|bye|ok|okay|great)\b/)) {
    return { text: "You are welcome! Ask me anything else, or leave your details if you would like the team to contact you.", suggestions: ["Get a quote", "Show me your work"], contact: false };
  }
  return {
    text: `I do not have a good answer to that right now, but the team will. Leave your details below, or reach them directly:\n${ways}`,
    suggestions: ["What services do you offer?", "Show me your work"],
    contact: true,
  };
}
