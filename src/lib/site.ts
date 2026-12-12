// ─────────────────────────────────────────────────────────────
// All editable site content lives here.
// Anything marked TODO is a placeholder to replace before launch.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Tecviziq",
  tagline: "Technology. Vision. Intelligence.",
  description:
    "Tecviziq is a digital studio in the UAE for performance marketing, content, websites and film production, built under one roof.",
  url: "https://tecviziq.com", // TODO: confirm final domain
  email: "hello@tecviziq.com", // TODO: real inbox
  whatsapp: "971500000000", // TODO: real WhatsApp number, digits only with country code
  phoneDisplay: "+971 50 000 0000", // TODO
  location: "Dubai, United Arab Emirates", // TODO: confirm city
  socials: [
    { label: "Instagram", href: "https://instagram.com/tecviziq" }, // TODO
    { label: "LinkedIn", href: "https://linkedin.com/company/tecviziq" }, // TODO
    { label: "Behance", href: "https://behance.net/tecviziq" }, // TODO
  ],
};

export const nav = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type Service = {
  slug: string;
  number: string;
  title: string;
  short: string;
  status: string; // shown in the cycling "status" ticker
  intro: string;
  deliverables: string[];
  outcomes: string[];
  tools: string[];
};

export const services: Service[] = [
  {
    slug: "digital-marketing",
    number: "01",
    title: "Digital Marketing",
    short: "Performance campaigns on Meta and Google, built around leads and revenue rather than likes.",
    status: "Optimizing campaigns",
    intro:
      "We plan, launch and scale paid campaigns that are judged by revenue, not reach. Strategy, creative testing, tracking and reporting all sit with one team, so nothing gets lost between agencies.",
    deliverables: [
      "Meta & Instagram ads",
      "Google Search, Performance Max & YouTube",
      "Lead generation funnels",
      "Pixel, CAPI & GA4 tracking setup",
      "CRM & WhatsApp lead follow-up flows",
      "Monthly performance reporting",
    ],
    outcomes: ["Lower cost per lead", "Clear ROAS reporting", "Faster creative testing"],
    tools: ["Meta Ads", "Google Ads", "GA4", "Looker Studio", "HubSpot"],
  },
  {
    slug: "content-creation",
    number: "02",
    title: "Content Creation",
    short: "Social content, scripts and AI-assisted visuals that sound like your brand.",
    status: "Writing scripts",
    intro:
      "Content calendars, reels, carousels and copy written in your brand's voice. We combine studio craft with AI-assisted production so you get more output without the quality dropping.",
    deliverables: [
      "Social media management",
      "Monthly content calendars",
      "Reels, carousels & static posts",
      "Scriptwriting & captions",
      "AI-assisted product imagery",
      "Brand voice guidelines",
    ],
    outcomes: ["Consistent posting", "Recognisable brand voice", "More content per budget"],
    tools: ["Instagram", "TikTok", "LinkedIn", "Photoshop", "Freepik AI"],
  },
  {
    slug: "web-development",
    number: "03",
    title: "Websites & E-commerce",
    short: "Fast, conversion-focused websites and online stores, from Shopify to custom builds.",
    status: "Deploying sites",
    intro:
      "Websites that load fast, rank well and turn visitors into enquiries. We design and build brochure sites, landing pages and full e-commerce stores, then keep improving them after launch.",
    deliverables: [
      "UI/UX design in Figma",
      "Custom Next.js websites",
      "Shopify & WordPress stores",
      "Landing pages for campaigns",
      "SEO foundations & site speed",
      "Care & maintenance plans",
    ],
    outcomes: ["Higher conversion rate", "Sub-2s load times", "Easy self-editing"],
    tools: ["Figma", "Next.js", "Shopify", "WordPress", "Vercel"],
  },
  {
    slug: "production",
    number: "04",
    title: "Film & Production",
    short: "Brand films, ad spots and product shoots with a cinematographer's eye.",
    status: "Rolling camera",
    intro:
      "From concept to final grade, we produce brand films, ads, reels and product photography. Our founder's background is in cinematography, so the craft goes into every frame.",
    deliverables: [
      "Brand films & ad commercials",
      "Product & lifestyle photography",
      "Reels & short-form video",
      "3D product renders",
      "Colour grading & motion graphics",
      "Event & launch coverage",
    ],
    outcomes: ["Premium brand perception", "Scroll-stopping ads", "Reusable asset library"],
    tools: ["DaVinci Resolve", "Premiere Pro", "After Effects", "Blender", "KeyShot"],
  },
];

export type Project = {
  slug: string;
  client: string;
  title: string;
  category: string;
  services: string[];
  year: string;
  summary: string;
  challenge: string;
  approach: string;
  results: { value: string; label: string }[];
  accent: string; // card gradient colour
};

// TODO: These are SAMPLE projects so the layout has content.
// Replace with real, approved case studies before going live.
export const projects: Project[] = [
  {
    slug: "heritage-jewellery-festive-campaign",
    client: "Heritage Jewellery Brand",
    title: "A festive campaign that filled the showrooms",
    category: "Performance + Production",
    services: ["Digital Marketing", "Film & Production"],
    year: "2026",
    summary: "Festive brand film and a Meta lead campaign for a multi-showroom jewellery brand.",
    challenge:
      "The brand needed showroom walk-ins during its biggest season, not just online reach, across several cities at once.",
    approach:
      "We shot one hero film and cut it into 20+ placements, then ran location-targeted lead ads with WhatsApp follow-up so every enquiry reached the nearest showroom.",
    results: [
      { value: "3.2×", label: "Return on ad spend" },
      { value: "-41%", label: "Cost per lead" },
      { value: "20+", label: "Ad cuts from one shoot" },
    ],
    accent: "#6c151e",
  },
  {
    slug: "luxury-real-estate-launch",
    client: "Real Estate Developer",
    title: "Launching a residential project with a podcast-led content plan",
    category: "Content + Web",
    services: ["Content Creation", "Websites & E-commerce"],
    year: "2026",
    summary: "Launch website and a long-form content series for a residential developer.",
    challenge:
      "Buyers needed trust before they would book a site visit, and the developer had little content beyond brochures.",
    approach:
      "We built a fast project microsite and a founder-led podcast series, then cut each episode into reels that pointed to the booking page.",
    results: [
      { value: "1.8s", label: "Average page load" },
      { value: "12", label: "Episodes produced" },
      { value: "+64%", label: "Site-visit bookings" },
    ],
    accent: "#a97c50",
  },
  {
    slug: "diamond-brand-ecommerce",
    client: "Diamond Jewellery Label",
    title: "Rebuilding an online store around product imagery",
    category: "Web + AI Imagery",
    services: ["Websites & E-commerce", "Content Creation"],
    year: "2026",
    summary: "Shopify rebuild with an AI-assisted product imagery pipeline.",
    challenge:
      "Hundreds of SKUs had inconsistent photography, and the store converted poorly on mobile.",
    approach:
      "We set up a retouching and AI imagery pipeline for consistent visuals, then redesigned the mobile product page and checkout.",
    results: [
      { value: "400+", label: "SKUs re-imaged" },
      { value: "+2.1×", label: "Mobile conversion" },
      { value: "-60%", label: "Imagery turnaround" },
    ],
    accent: "#8e1f2b",
  },
  {
    slug: "f-and-b-social-relaunch",
    client: "Restaurant Group",
    title: "A social relaunch built on short-form video",
    category: "Content + Production",
    services: ["Content Creation", "Film & Production"],
    year: "2025",
    summary: "Monthly reels production and social management for a restaurant group.",
    challenge: "Their feed looked dated and engagement had stalled for over a year.",
    approach:
      "Monthly shoot days, a new visual identity for the feed and a posting rhythm built around reels.",
    results: [
      { value: "+180%", label: "Engagement rate" },
      { value: "30", label: "Reels per month" },
      { value: "4.5M", label: "Organic views" },
    ],
    accent: "#c48a5c",
  },
];

export const stats = [
  { value: "6+", label: "Years in digital marketing" }, // TODO: confirm figures
  { value: "4", label: "Disciplines under one roof" },
  { value: "100+", label: "Campaigns launched" },
  { value: "UAE · IN", label: "Teams across two markets" },
];

export const process = [
  { step: "01", title: "Discover", text: "We learn your business, audience and numbers, then agree on what success looks like." },
  { step: "02", title: "Plan", text: "Strategy, channel mix, content calendar and production plan, with timelines and budget." },
  { step: "03", title: "Create", text: "Design, shoot, write and build. You review at set checkpoints, not at the last minute." },
  { step: "04", title: "Launch & grow", text: "We go live, measure everything and keep improving with monthly reports." },
];

export const whatsappLink = (text = "Hi Tecviziq, I'd like to discuss a project.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
