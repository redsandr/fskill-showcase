import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import { ShowcaseInteractions } from "./showcase-interactions";
import { ScrollProgress } from "./scroll-progress";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Fskill — Every Number Traceable",
  description: "Trace finance findings to their source, review the evidence, and approve corrections before books change.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><ShowcaseInteractions /><ScrollProgress />{children}<Analytics /></body>
    </html>
  );
}
