// ─────────────────────────────────────────────────────────────
// All editable site content lives here.
// Anything marked TODO is a placeholder to replace before launch.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Tecviziq",
  tagline: "Technology. Vision. Intelligence.",
  description:
    "Tecviziq is a digital studio in the UAE for performance marketing, content, websites and film production, built under one roof.",
  url: "https://www.tecviziq.com", // live domain (tecviziq.com redirects here)
  email: "hello@tecviziq.com", // TODO: real inbox
  whatsapp: "971500000000", // TODO: real WhatsApp number, digits only with country code
  phoneDisplay: "+971 50 000 0000", // TODO
  location: "Dubai, United Arab Emirates", // TODO: confirm city
  // Hero showreel. Put a short looping MP4 (muted, about 10-20s, under 8 MB) in /public
  // and set e.g. heroVideo: "/hero.mp4". Leave empty to show the animated network instead.
  heroVideo: "",
  heroPoster: "", // optional still frame shown while the video loads, e.g. "/hero-poster.jpg"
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
  // Optional short muted clip (MP4 in /public) that plays when someone hovers the card,
  // e.g. "/reels/content.mp4". Leave it out for no video.
  video?: string;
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
  client: string; // the kind of client this concept is for
  title: string;
  category: string;
  services: string[];
  year: string;
  concept: boolean; // true = sample concept, not a real client project
  summary: string;
  challenge: string;
  approach: string;
  focus: string[]; // key deliverables or metrics the work targets
  accent: string; // card gradient colour
  // Optional before/after slider on the case study page. Put both images in /public, e.g.
  // { before: "/work/ring-raw.jpg", after: "/work/ring-final.jpg", caption: "Retouch and colour grade" }
  beforeAfter?: { before: string; after: string; caption?: string };
};

// These are CONCEPT projects that show how Tecviziq would approach a brief.
// They make no claims about real clients or results. When a real case study is
// approved, add it with concept: false and real figures.
export const projects: Project[] = [
  {
    slug: "heritage-jewellery-festive-campaign",
    client: "Heritage jewellery brand",
    title: "A festive campaign built to drive showroom walk-ins",
    category: "Performance + Production",
    services: ["Digital Marketing", "Film & Production"],
    year: "2026",
    concept: true,
    summary: "One brand film and a location-targeted lead campaign for a multi-showroom jewellery brand.",
    challenge:
      "A jewellery brand with showrooms in several cities needs walk-ins during its biggest season, not just online reach.",
    approach:
      "Shoot one hero film and cut it into placements for every format, then run location-targeted lead ads with WhatsApp follow-up so each enquiry reaches the nearest showroom.",
    focus: ["Return on ad spend", "Cost per lead", "Showroom walk-ins"],
    accent: "#6c151e",
  },
  {
    slug: "luxury-real-estate-launch",
    client: "Residential developer",
    title: "Launching a residential project with a podcast-led content plan",
    category: "Content + Web",
    services: ["Content Creation", "Websites & E-commerce"],
    year: "2026",
    concept: true,
    summary: "A launch microsite and a long-form content series for a residential developer.",
    challenge:
      "Buyers need to trust a developer before booking a site visit, and most developers have little content beyond brochures.",
    approach:
      "Build a fast project microsite and a founder-led podcast series, then cut each episode into reels that point to the booking page.",
    focus: ["Site-visit bookings", "Page speed", "Content library"],
    accent: "#a97c50",
  },
  {
    slug: "diamond-brand-ecommerce",
    client: "Diamond jewellery label",
    title: "Rebuilding an online store around product imagery",
    category: "Web + AI Imagery",
    services: ["Websites & E-commerce", "Content Creation"],
    year: "2026",
    concept: true,
    summary: "A Shopify rebuild paired with an AI-assisted product imagery pipeline.",
    challenge:
      "Hundreds of products with inconsistent photography, and a store that converts poorly on mobile.",
    approach:
      "Set up a retouching and AI imagery pipeline for consistent visuals, then redesign the mobile product page and checkout.",
    focus: ["Mobile conversion rate", "Imagery turnaround", "Visual consistency"],
    accent: "#8e1f2b",
  },
  {
    slug: "f-and-b-social-relaunch",
    client: "Restaurant group",
    title: "A social relaunch built on short-form video",
    category: "Content + Production",
    services: ["Content Creation", "Film & Production"],
    year: "2026",
    concept: true,
    summary: "Monthly reels production and social media management for a restaurant group.",
    challenge: "A dated feed and engagement that has stalled for over a year.",
    approach:
      "Monthly shoot days, a refreshed visual identity for the feed and a posting rhythm built around reels.",
    focus: ["Engagement rate", "Reach from reels", "Posting consistency"],
    accent: "#c48a5c",
  },
];

// Images for the moving work strip on the home page. While this is empty the strip
// shows branded tiles for each concept project and service instead.
// Example: { src: "/gallery/reel-01.jpg", label: "Festive campaign", tag: "Production", href: "/work" }
export const gallery: { src: string; label: string; tag: string; href: string }[] = [];

// Words that rotate at the end of the home headline: "We build brands that …"
export const heroWords = ["perform.", "get seen.", "convert.", "sell."];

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
