import type { Metadata } from "next";
import { featurePages } from "../feature-data";
import { SITE_URL } from "../../site";

// Each feature page gets its own title, description and canonical address, so search engines index it
// as a page of its own instead of treating it as a copy of the home page.
export function featureMetadata(slug: string): Metadata {
  const feature = featurePages[slug];
  if (!feature) return {};
  const title = `${feature.title} — fskill`;
  return {
    title,
    description: feature.summary,
    alternates: { canonical: `/features/${slug}/` },
    openGraph: { title, description: feature.summary, url: `/features/${slug}/`, siteName: "fskill", type: "article", locale: "en_US" },
    twitter: { card: "summary_large_image", title, description: feature.summary },
    robots: { index: true, follow: true },
  };
}
