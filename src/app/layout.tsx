import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Poppins, Unbounded } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { Cursor } from "@/components/Cursor";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { IntroLoader, introSkipScript } from "@/components/IntroLoader";
import { SiteOnly } from "@/components/SiteOnly";
import { services, site } from "@/lib/site";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["300", "400", "500", "600"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "500", "600"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Digital Marketing, Content, Web & Production in the UAE`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    locale: "en_AE",
    type: "website",
  },
  twitter: { card: "summary_large_image", site: "@Tecviziq", title: site.name, description: site.description },
  alternates: { canonical: "/" },
  // Meta (Facebook) Business domain verification for tecviziq.com
  other: { "facebook-domain-verification": "9rmfj2yw1ht00e7mp0xuuvri6sbsby" },
  keywords: ["digital marketing agency Dubai", "content creation UAE", "website development Dubai", "video production Dubai", "performance marketing UAE"],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  url: site.url,
  logo: `${site.url}/logo.svg`,
  email: site.email,
  telephone: site.phoneDisplay,
  address: { "@type": "PostalAddress", addressCountry: "AE" },
  areaServed: ["AE", "IN"],
  sameAs: site.socials.map((s) => s.href),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.short } })),
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${unbounded.variable} ${jetbrains.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <SiteOnly>
          <script dangerouslySetInnerHTML={{ __html: introSkipScript }} />
          <IntroLoader />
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SiteOnly>
          <FloatingWhatsApp />
          <Cursor />
          <Analytics />
        </SiteOnly>
      </body>
    </html>
  );
}
