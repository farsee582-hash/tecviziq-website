import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Poppins } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { Cursor } from "@/components/Cursor";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { IntroLoader, introSkipScript } from "@/components/IntroLoader";
import { SiteOnly } from "@/components/SiteOnly";
import { SiteDetails } from "@/components/SiteDetails";
import { Vision } from "@/components/vision/Vision";
import { getContent } from "@/lib/content";
import { site } from "@/lib/site";
import "./globals.css";
import "./site.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["300", "400", "500", "600"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
const cormorant = Cormorant_Garamond({ variable: "--font-serif-display", subsets: ["latin"], weight: ["400"] });

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getContent();
  return {
    metadataBase: new URL(site.url),
    title: {
      default: seo.homeTitle,
      template: `%s | ${site.name}`,
    },
    description: seo.homeText,
    openGraph: {
      title: site.name,
      description: seo.homeText,
      url: site.url,
      siteName: site.name,
      locale: "en_AE",
      type: "website",
    },
    twitter: { card: "summary_large_image", site: "@Tecviziq", title: site.name, description: seo.homeText },
    // Meta (Facebook) Business domain verification for tecviziq.com
    other: { "facebook-domain-verification": "9rmfj2yw1ht00e7mp0xuuvri6sbsby" },
    keywords: ["digital marketing agency Dubai", "content creation UAE", "website development Dubai", "video production Dubai", "performance marketing UAE"],
  };
}

async function businessJsonLd() {
  const { contact, socials, services } = await getContent();
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    slogan: site.tagline,
    description: site.description,
    url: site.url,
    logo: `${site.url}/logo.svg`,
    email: contact.email,
    telephone: contact.phone,
    address: { "@type": "PostalAddress", addressCountry: "AE" },
    areaServed: ["AE", "IN"],
    sameAs: socials.map((s) => s.href),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.short } })),
    },
  };
  // "<" is escaped so saved text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const viewport: Viewport = {
  themeColor: "#07070c",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { contact, vision } = await getContent();
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${jetbrains.variable} ${cormorant.variable} antialiased`}>
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <SiteDetails whatsapp={contact.whatsapp} email={contact.email}>
          <SiteOnly>
            <script dangerouslySetInnerHTML={{ __html: introSkipScript }} />
            <IntroLoader />
            <div aria-hidden="true" className="ambient" />
          </SiteOnly>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg">
            Skip to content
          </a>
          <SiteOnly>
            <Header />
          </SiteOnly>
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteOnly>
            <Footer />
          </SiteOnly>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: await businessJsonLd() }} />
          <SiteOnly>
            <FloatingWhatsApp />
            {vision.on && <Vision greeting={vision.greeting} starters={vision.starters} />}
            <Cursor />
            <Analytics />
          </SiteOnly>
        </SiteDetails>
      </body>
    </html>
  );
}
