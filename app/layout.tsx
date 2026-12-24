import type { Metadata } from "next";
import "./globals.css";
import "./easy.css";
import "lenis/dist/lenis.css";
import { ShowcaseInteractions } from "./showcase-interactions";
import { ScrollProgress } from "./scroll-progress";
import { MotionEngine } from "./motion-engine";
import { SITE_URL } from "./site";

const title = "fskill — Traceable finance checks for AI agents";
const description = "A free, open-source finance skill for AI agents. It shows where every number comes from and prepares fixes that change nothing until you approve.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: { google: "7jrOBb92lvXSaciVY1w7_gb8_LxdVFDrJeZQ9SUDh1E" },
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: "/", siteName: "fskill", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

// Structured data so search engines can show what fskill is, where it lives and who publishes it.
const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "fskill",
  description,
  url: SITE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  license: "https://opensource.org/licenses/MIT",
  codeRepository: "https://github.com/redsandr/fskill",
  author: { "@type": "Person", name: "redsandr", url: "https://github.com/redsandr" },
};

// The site name that search engines show next to the address.
const websiteData = { "@context": "https://schema.org", "@type": "WebSite", name: "fskill", url: SITE_URL };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }} />
        <ShowcaseInteractions />
        <MotionEngine><ScrollProgress />{children}</MotionEngine>
      </body>
    </html>
  );
}
