import { heroWords, process as steps, services, site, stats } from "./site";
import type { Media } from "./work-types";

/**
 * Every editable part of the website. The admin panel draws its forms from this
 * list, and the server checks saved values against it, so adding a field here is
 * all it takes to make something editable (then use it on the page).
 */
export type Field = {
  key: string;
  label: string;
  type: "text" | "area" | "lines" | "email" | "phone" | "url" | "image" | "video" | "toggle" | "list";
  required?: boolean;
  max?: number; // characters, or items for "lines" and "list"
  hint?: string;
  fields?: Field[]; // for "list"
  itemName?: string; // for "list"
};
export type Section = { id: string; group: "Pages" | "Trust" | "Settings"; title: string; intro?: string; path?: string; fields: Field[] };

const seoFields = (page: string, label: string): Field[] => [
  { key: `${page}Title`, label: `${label}: title`, type: "text", max: 70, required: true },
  { key: `${page}Text`, label: `${label}: description`, type: "area", max: 170, required: true },
];

export const sections: Section[] = [
  {
    id: "home", group: "Pages", title: "Home page", path: "/",
    fields: [
      { key: "line1", label: "Headline, first line", type: "text", required: true, max: 40 },
      { key: "line2", label: "Headline, second line", type: "text", required: true, max: 20, hint: "Followed by the changing words below." },
      { key: "words", label: "Changing words, one per line", type: "lines", required: true, max: 6 },
      { key: "intro", label: "Intro", type: "area", required: true, max: 400 },
      { key: "video", label: "Showreel", type: "video", hint: "10 to 20 seconds, landscape, no sound needed. Keep it under 8 MB so the page opens quickly." },
      { key: "poster", label: "Showreel still picture", type: "image", hint: "Shown while the video loads." },
      { key: "stats", label: "Numbers", type: "list", itemName: "number", max: 4, hint: "Also shown on the About page. Use only figures you can prove.", fields: [
        { key: "value", label: "Number", type: "text", required: true, max: 12 },
        { key: "label", label: "What it means", type: "text", required: true, max: 60 },
      ] },
      { key: "steps", label: "How we work", type: "list", itemName: "step", max: 4, hint: "Shown on the home page. Each service page has its own steps.", fields: [
        { key: "title", label: "Step", type: "text", required: true, max: 40 },
        { key: "text", label: "Explanation", type: "area", required: true, max: 240 },
      ] },
    ],
  },
  {
    id: "about", group: "Pages", title: "About page", path: "/about",
    fields: [
      { key: "portrait", label: "Your portrait", type: "image", hint: "Vertical photo, 1200 × 1500 pixels or larger." },
      { key: "name", label: "Your name", type: "text", required: true, max: 60 },
      { key: "role", label: "Your role", type: "text", required: true, max: 40 },
      { key: "bio", label: "Your story", type: "area", required: true, max: 3000, hint: "Leave an empty line between paragraphs." },
      { key: "intro", label: "Page intro", type: "area", required: true, max: 400 },
    ],
  },
  ...services.map((s): Section => ({
    id: `service-${s.slug}`, group: "Pages", title: s.title, path: `/services/${s.slug}`,
    fields: [
      { key: "short", label: "Short description", type: "area", required: true, max: 200 },
      { key: "intro", label: "Page intro", type: "area", required: true, max: 600 },
      { key: "deliverables", label: "What is included, one per line", type: "lines", required: true, max: 12 },
      { key: "outcomes", label: "What clients get, one per line", type: "lines", required: true, max: 6 },
      { key: "tools", label: "Tools, one per line", type: "lines", max: 12 },
      { key: "video", label: "Short clip", type: "video", hint: "Plays when someone points at this service on the home page. 5 to 8 seconds." },
      { key: "steps", label: "How this work runs", type: "list", itemName: "step", max: 4, fields: [
        { key: "title", label: "Step", type: "text", required: true, max: 40 },
        { key: "text", label: "Explanation", type: "area", required: true, max: 240 },
      ] },
    ],
  })),
  {
    id: "reviews", group: "Trust", title: "Client reviews", path: "/", intro: "Shown on the home page. The section stays hidden until you add one. Only add real reviews, with the client's permission.",
    fields: [{ key: "items", label: "Reviews", type: "list", itemName: "review", max: 9, fields: [
      { key: "quote", label: "What they said", type: "area", required: true, max: 500 },
      { key: "name", label: "Name", type: "text", required: true, max: 80 },
      { key: "company", label: "Role and company", type: "text", max: 100 },
      { key: "photo", label: "Photo", type: "image" },
    ] }],
  },
  {
    id: "logos", group: "Trust", title: "Client logos", path: "/", intro: "Shown on the home page. The section stays hidden until you add one. Transparent PNG files look best.",
    fields: [{ key: "items", label: "Logos", type: "list", itemName: "logo", max: 16, fields: [
      { key: "name", label: "Client name", type: "text", required: true, max: 80 },
      { key: "image", label: "Logo", type: "image", required: true },
    ] }],
  },
  {
    id: "contact", group: "Settings", title: "Contact details", path: "/contact",
    fields: [
      { key: "whatsapp", label: "WhatsApp number", type: "phone", required: true, hint: "With country code, for example +91 75589 09644." },
      { key: "phone", label: "Phone number to show", type: "text", required: true, max: 30 },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "location", label: "Location", type: "text", required: true, max: 120 },
      { key: "hours", label: "Working hours", type: "text", max: 80 },
      { key: "instagram", label: "Instagram link", type: "url" },
      { key: "linkedin", label: "LinkedIn link", type: "url" },
      { key: "x", label: "X link", type: "url" },
      { key: "facebook", label: "Facebook link", type: "url" },
      { key: "youtube", label: "YouTube link", type: "url" },
    ],
  },
  {
    id: "vision", group: "Settings", title: "Vision chatbot", intro: "Vision answers visitors using your services, projects, contact details and the notes below. Read the conversations under Chats.",
    fields: [
      { key: "on", label: "Show Vision on the website", type: "toggle" },
      { key: "greeting", label: "First message", type: "area", required: true, max: 300, hint: "In English. Arabic, Malayalam and Hindi have their own fixed versions of this and the questions below." },
      { key: "starters", label: "Questions to suggest, one per line", type: "lines", required: true, max: 4 },
      { key: "knowledge", label: "Extra notes for Vision", type: "area", max: 6000, hint: "Prices, offers, delivery times, common questions and answers. Vision may tell visitors anything you write here, so leave out private information." },
    ],
  },
  {
    id: "seo", group: "Settings", title: "Google search text", intro: "The title and description Google can show for each page.",
    fields: [...seoFields("home", "Home"), ...seoFields("services", "Services"), ...seoFields("work", "Work"), ...seoFields("about", "About"), ...seoFields("contact", "Contact")],
  },
  {
    id: "privacy", group: "Settings", title: "Privacy policy", path: "/privacy",
    fields: [{ key: "items", label: "Parts", type: "list", itemName: "part", max: 20, fields: [
      { key: "title", label: "Heading", type: "text", required: true, max: 100 },
      { key: "text", label: "Text", type: "area", required: true, max: 3000 },
    ] }],
  },
];

type ServiceText = { short: string; intro: string; deliverables: string[]; outcomes: string[]; tools: string[]; steps: { title: string; text: string }[]; video: Media | null };

const social = (label: string) => site.socials.find((s) => s.label === label)?.href ?? "";

export const defaults = {
  home: {
    line1: "We build brands",
    line2: "that",
    words: heroWords,
    intro: "Tecviziq is a UAE digital studio that runs branding, performance marketing, content, websites, film production and business intelligence under one roof, so strategy and execution stay with the same team.",
    video: null as Media | null,
    poster: null as Media | null,
    stats,
    steps: steps.map(({ title, text }) => ({ title, text })),
  },
  about: {
    portrait: null as Media | null,
    name: "Farseen P T",
    role: "Founder",
    bio: "Farseen started as a graphic designer and cinematographer, then spent more than six years leading digital marketing for agencies and brands, most recently heading digital for a heritage jewellery brand with showrooms across South India.\n\nThat mix of camera, design software and ad dashboards is the idea behind Tecviziq: one team that can plan a campaign, shoot it, build the landing page and report on the revenue.",
    intro: "Tecviziq was set up so brands no longer have to choose between a creative agency and a performance agency. We are both.",
  },
  reviews: { items: [] as { quote: string; name: string; company: string; photo: Media | null }[] },
  logos: { items: [] as { name: string; image: Media | null }[] },
  contact: {
    whatsapp: site.whatsapp,
    phone: site.phoneDisplay,
    email: site.email,
    location: site.location,
    hours: "Mon–Sat, 9:00–19:00 GST",
    instagram: social("Instagram"),
    linkedin: social("LinkedIn"),
    x: social("X"),
    facebook: "",
    youtube: "",
  },
  vision: {
    on: true,
    greeting: "Hi, I'm Vision, Tecviziq's AI assistant. Ask me anything about our services or your project, and I'll suggest what could work for you.",
    starters: ["What services do you offer?", "I need more customers", "I need a new website", "Show me your work"],
    knowledge: "",
  },
  seo: {
    homeTitle: "Tecviziq | Digital Marketing, Content, Web & Production in the UAE",
    homeText: site.description,
    servicesTitle: "Services",
    servicesText: "Branding, performance marketing, content creation, websites, film production and business intelligence from one UAE studio.",
    workTitle: "Work",
    workText: "Case studies across branding, performance marketing, content, websites, production and business intelligence.",
    aboutTitle: "About",
    aboutText: "Tecviziq brings marketing, design, web and film production together in one UAE studio.",
    contactTitle: "Contact",
    contactText: "Start a project with Tecviziq. Message us on WhatsApp or send a brief.",
  },
  privacy: {
    items: [
      { title: "What we collect", text: "When you send the contact form, we save your name, email, message and anything else you choose to add, such as your phone number, company, services and budget. If you use the brief builder, we save the options you picked." },
      { title: "Chat with Vision", text: "Vision is an AI assistant. When you chat with it, we save the conversation so we can improve our answers and follow up on your questions, and the Tecviziq team can read it. Your messages are processed by AI service providers, Anthropic and Vercel, to write the replies. Please do not share passwords, card numbers or other sensitive details in the chat." },
      { title: "Why we collect it", text: "We use these details to reply to you and prepare a proposal. We do not sell them." },
      { title: "Cookies and advertising", text: "This website uses the Meta Pixel, which tells us and Meta which pages are visited and when someone contacts us. It helps us measure and improve our advertising. You can limit this in your browser and in your Facebook and Instagram ad settings." },
      { title: "Services we use", text: "The website and the enquiries sent through it are stored with Vercel, our hosting provider. If you message us on WhatsApp, WhatsApp's own privacy policy also applies." },
      { title: "Your choices", text: "You can ask to see, correct or delete the details we hold about you. Email us and we will take care of it." },
    ],
  },
};

export type SavedContent = Record<string, Record<string, unknown>>;
export type ContentDefaults = typeof defaults & Record<`service-${string}`, ServiceText>;

/** The current values of one section: what was saved, on top of the defaults. */
export function sectionValue(id: string, saved: SavedContent): Record<string, unknown> {
  const service = services.find((s) => `service-${s.slug}` === id);
  const base = service
    ? { short: service.short, intro: service.intro, deliverables: service.deliverables, outcomes: service.outcomes, tools: service.tools, steps: service.steps, video: null }
    : (defaults as Record<string, Record<string, unknown>>)[id];
  return { ...base, ...saved[id] };
}

/* ───────── Checking what the browser sent ───────── */

type Clean = { value: Record<string, unknown> } | { error: string };

export function cleanSection(section: Pick<Section, "fields">, input: unknown, cleanMedia: (v: unknown) => Media | null): Clean {
  const from = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const value: Record<string, unknown> = {};
  for (const f of section.fields) {
    const raw = from[f.key];
    const text = typeof raw === "string" ? raw.trim() : "";
    let empty = !text;
    if (f.type === "text" || f.type === "area") value[f.key] = text.slice(0, f.max ?? 500);
    else if (f.type === "toggle") {
      value[f.key] = raw === true;
      empty = false;
    } else if (f.type === "email") {
      if (text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return { error: `${f.label}: this does not look like an email address.` };
      value[f.key] = text.slice(0, 200);
    } else if (f.type === "phone") {
      const digits = text.replace(/\D/g, "");
      if (text && (digits.length < 8 || digits.length > 15)) return { error: `${f.label}: include the country code and the full number.` };
      value[f.key] = digits;
    } else if (f.type === "url") {
      if (text && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(text)) return { error: `${f.label}: start with https://` };
      value[f.key] = text.slice(0, 300);
    } else if (f.type === "lines") {
      const lines = (Array.isArray(raw) ? raw : []).map((l) => (typeof l === "string" ? l.trim().slice(0, 120) : "")).filter((l, i, all) => l && all.indexOf(l) === i).slice(0, f.max ?? 20);
      value[f.key] = lines;
      empty = !lines.length;
    } else if (f.type === "image" || f.type === "video") {
      const m = cleanMedia(raw);
      value[f.key] = m?.type === f.type ? m : null;
      empty = !value[f.key];
    } else {
      const items: unknown[] = [];
      for (const [i, item] of (Array.isArray(raw) ? raw : []).slice(0, f.max ?? 20).entries()) {
        const r = cleanSection({ fields: f.fields ?? [] }, item, cleanMedia);
        if ("error" in r) return { error: `${f.itemName ?? "Item"} ${i + 1}, ${r.error}`.replace(/^./, (c) => c.toUpperCase()) };
        items.push(r.value);
      }
      value[f.key] = items;
      empty = !items.length;
    }
    if (f.required && empty) return { error: `${f.label}: this cannot be empty.` };
  }
  return { value };
}
