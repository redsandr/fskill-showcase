import baked from "./latest-release.json";

export type LatestRelease = Readonly<{
  version: string;
  url: string;
  headline: string;
  highlights: readonly string[];
  publishedAt: string;
}>;

// Written by scripts/fetch-release.mjs at build time, so the page has content before any request.
export const bakedRelease: LatestRelease = baked;

const API = "https://api.github.com/repos/redsandr/fskill/releases/latest";

type GitHubRelease = { tag_name?: string; html_url?: string; name?: string; body?: string; published_at?: string };

// Same rules as scripts/fetch-release.mjs: the first plain line is the headline,
// and the bold labels of the first three bullets are the highlights.
export function parseRelease(release: GitHubRelease): LatestRelease {
  const lines = String(release.body ?? "").replace(/\r\n/g, "\n").split("\n").map((line) => line.trim());
  const headline = lines.find((line) => line && !line.startsWith("#") && !line.startsWith("-") && !line.startsWith("**")) ?? release.name ?? "";
  const highlights = lines
    .filter((line) => line.startsWith("- **"))
    .map((line) => line.slice(4, line.indexOf("**", 4)).trim().replace(/[.:]$/, ""))
    .filter(Boolean)
    .slice(0, 3);
  return {
    version: release.tag_name ?? "",
    url: release.html_url ?? "https://github.com/redsandr/fskill/releases/latest",
    headline: headline.replace(/[*`]/g, ""),
    highlights,
    publishedAt: release.published_at ?? "",
  };
}

// Checks GitHub in the visitor's browser, so a new release shows without a rebuild.
// Returns null when GitHub cannot be reached; the page then keeps the baked release.
export async function fetchLatestRelease(signal?: AbortSignal): Promise<LatestRelease | null> {
  try {
    const response = await fetch(API, { headers: { Accept: "application/vnd.github+json" }, signal });
    if (!response.ok) return null;
    const release = parseRelease((await response.json()) as GitHubRelease);
    return release.version && release.headline ? release : null;
  } catch {
    return null;
  }
}
