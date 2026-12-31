import type { Media } from "./work-types";

// ─────────────────────────────────────────────────────────────
// Starting content for the site. Most of it can be changed at /admin,
// and what is saved there is used instead (see content-schema.ts).
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Tecviziq",
  tagline: "Technology. Vision. Intelligence.",
  description:
    "Tecviziq is a digital studio in the UAE for branding, performance marketing, content, websites, film production and business intelligence, built under one roof.",
  url: "https://www.tecviziq.com", // live domain (tecviziq.com redirects here)
  email: "admin@tecviziq.com",
  whatsapp: "971589507113", // digits only, with country code
  phoneDisplay: "+971 58 950 7113",
  location: "UAE",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/tecviziq/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/tecviziq/" },
    { label: "X", href: "https://x.com/Tecviziq" },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61597433312558" },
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
  steps: { title: string; text: string }[]; // how this kind of work runs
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
    steps: [
      { title: "Audit", text: "We check your ad accounts, tracking and past results, then agree on a target cost per lead or sale." },
      { title: "Plan", text: "We choose the channels, audiences, offers and budget split, and set up the tracking before any money is spent." },
      { title: "Launch", text: "Ads go live with several creatives and audiences, so we can see quickly what brings in good leads." },
      { title: "Improve", text: "We move budget to what works, replace tired ads and send you a clear report every month." },
    ],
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
    steps: [
      { title: "Find your voice", text: "We study your brand, audience and competitors, then agree on the tone, look and topics." },
      { title: "Plan the month", text: "You get a content calendar with ideas, captions and formats to approve before anything is made." },
      { title: "Create", text: "We write, design, shoot and edit the posts and reels, and you review them in one batch." },
      { title: "Post & learn", text: "We publish on schedule, see what people save and share, and use that to plan the next month." },
    ],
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
    steps: [
      { title: "Map it out", text: "We agree on what the site must do, who it is for and which pages it needs." },
      { title: "Design", text: "You see the key pages in Figma, on desktop and phone, and approve them before we build." },
      { title: "Build", text: "We develop the site, add your content, and test speed, forms and every screen size." },
      { title: "Launch & care", text: "We connect your domain and tracking, show you how to edit the site, and keep it updated." },
    ],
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
    steps: [
      { title: "Concept", text: "We turn your brief into an idea, a script and a visual style that suits the brand." },
      { title: "Pre-production", text: "Storyboard, shot list, locations, cast and schedule are all agreed before the shoot day." },
      { title: "Shoot", text: "We film and photograph with a planned set-up, and you can check the key shots on the day." },
      { title: "Edit & deliver", text: "Edit, colour grade, sound and graphics, then final files cut for every platform you use." },
    ],
  },
  {
    slug: "business-intelligence",
    number: "05",
    title: "Business Intelligence",
    short: "Clear dashboards that bring your sales, marketing and customer numbers into one place.",
    status: "Reading the data",
    intro:
      "We connect the tools you already use and turn the numbers into dashboards your team can read at a glance. You see what is selling, what each lead costs and where to spend next, without waiting for someone to build a report.",
    deliverables: [
      "Sales & revenue dashboards",
      "Marketing & ad spend reporting",
      "Customer & product analysis",
      "Data clean-up & connection",
      "Automatic report updates",
      "Team training & handover",
    ],
    outcomes: ["One place for your numbers", "Less manual reporting", "Decisions based on data"],
    tools: ["Power BI", "Looker Studio", "Excel", "Google Sheets", "GA4"],
    steps: [
      { title: "Ask the right questions", text: "We find out which decisions you need to make and which numbers would help you make them." },
      { title: "Connect the data", text: "We bring your sales, ads and customer data together, then clean it so the numbers can be trusted." },
      { title: "Build the dashboard", text: "You see an early version, tell us what is missing, and we refine it until it reads at a glance." },
      { title: "Train & hand over", text: "We set up automatic updates, show your team how to use it, and adjust it as your needs change." },
    ],
  },
  {
    slug: "branding",
    number: "06",
    title: "Branding",
    short: "Logos, colours and guidelines that make your brand easy to recognise everywhere.",
    status: "Shaping brands",
    intro:
      "We design the look of your brand and the rules that keep it consistent, from the logo to packaging and social posts. The same team then carries it into your website, content and campaigns.",
    deliverables: [
      "Logo & visual identity",
      "Colour & typography system",
      "Brand guidelines",
      "Packaging & print design",
      "Social media templates",
      "Rebranding & brand refresh",
    ],
    outcomes: ["A recognisable brand", "One consistent look", "Files ready for any use"],
    tools: ["Illustrator", "Photoshop", "InDesign", "Figma"],
    steps: [
      { title: "Understand", text: "We learn your story, customers and competitors, and find what makes you different." },
      { title: "Explore", text: "We present design directions with logo ideas, colours and type, and you choose one." },
      { title: "Refine", text: "We develop the chosen direction and test it on real items such as packaging, signs and social posts." },
      { title: "Deliver", text: "You get the final logo files, templates and brand guidelines, ready for your team and printers." },
    ],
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
  label?: string; // shown instead of "Concept"
  summary: string;
  challenge: string;
  approach: string;
  focus: string[]; // key deliverables or metrics the work targets
  accent: string; // card gradient colour
  // Optional before/after slider on the case study page. Put both images in /public, e.g.
  // { before: "/work/ring-raw.jpg", after: "/work/ring-final.jpg", caption: "Retouch and colour grade" }
  // Set by projects uploaded in /admin
  cover?: Media;
  media?: Media[];
  beforeAfter?: { before: string; after: string; caption?: string };
};

// Our Power BI dashboard, shown with invented data. It has its own page in app/work/one-dashboard-four-views
// and stays under Work even when the concept projects below are switched off.
export const biProject: Project = {
  slug: "one-dashboard-four-views",
  client: "Sales team",
  title: "One dashboard, four views",
  category: "Business Intelligence",
  services: ["Business Intelligence"],
  year: "2026",
  concept: true,
  label: "Power BI dashboard",
  summary: "A Power BI sales dashboard with its own page for the Vice President, regional managers, teams and account managers.",
  challenge:
    "A sales team keeps a year of customer visits in one long sheet. The Vice President, the regional managers and the account managers each need a different answer from it, so each of them ends up building their own report.",
  approach:
    "Start with the question each person asks, then give each one a single screen that answers it. Every screen reads the same numbers, so a healthy total can be followed down to the region, the team and the person behind it.",
  focus: [],
  accent: "#2c2a7e",
  cover: { url: "/work/bi-laptop.webp", type: "image", width: 2000, height: 1250 },
  media: [
    { url: "/work/bi-office.webp", type: "image", width: 2000, height: 1125 },
    ...["regional-manager", "account-manager", "vice-president", "team", "actual-vs-target"].map((page) => ({ url: `/work/bi-${page}.webp`, type: "image" as const, width: 1900, height: 1084 })),
  ],
};

// These are CONCEPT projects that show how Tecviziq would approach a brief.
// They make no claims about real clients or results. Real projects are added in /admin.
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
    accent: "#2c2a7e",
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
    accent: "#6b69e0",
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
    accent: "#3d3aa8",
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
    accent: "#8583ea",
  },
];

// Images for the moving work strip on the home page. While this is empty the strip
// shows branded tiles for each concept project and service instead.
// Example: { src: "/gallery/reel-01.jpg", label: "Festive campaign", tag: "Production", href: "/work" }
export const gallery: { src: string; label: string; tag: string; href: string }[] = [];

// Words that rotate at the end of the home headline: "We build brands that …"
export const heroWords = ["perform.", "get seen.", "convert.", "sell."];

export const stats = [
  { value: "6+", label: "Years in digital marketing" },
  { value: "6", label: "Disciplines under one roof" },
  { value: "100+", label: "Campaigns launched" },
  { value: "UAE · IN", label: "Teams across two markets" },
];

export const process = [
  { step: "01", title: "Discover", text: "We learn your business, audience and numbers, then agree on what success looks like." },
  { step: "02", title: "Plan", text: "Strategy, channel mix, content calendar and production plan, with timelines and budget." },
  { step: "03", title: "Create", text: "Design, shoot, write and build. You review at set checkpoints, not at the last minute." },
  { step: "04", title: "Launch & grow", text: "We go live, measure everything and keep improving with monthly reports." },
];

export const whatsappLink = (number: string, text = "Hi Tecviziq, I'd like to discuss a project.") =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
