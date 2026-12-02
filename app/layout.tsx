import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import { ShowcaseInteractions } from "./showcase-interactions";
import { ScrollProgress } from "./scroll-progress";

export const metadata: Metadata = {
  verification: { google: "7jrOBb92lvXSaciVY1w7_gb8_LxdVFDrJeZQ9SUDh1E" },
  title: "Fskill — Every Number Traceable",
  description: "Trace finance findings to their source, review the evidence, and approve corrections before books change.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><ShowcaseInteractions /><ScrollProgress />{children}</body>
    </html>
  );
}
