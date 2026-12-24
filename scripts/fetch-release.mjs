// Writes app/releases.json (the three newest published fskill releases) and app/latest-release.json
// (the first of them) from GitHub before each build. If GitHub cannot be reached, the committed files stay
// as they are and the build continues.
import { readFile, writeFile } from "node:fs/promises";

const API = "https://api.github.com/repos/redsandr/fskill/releases?per_page=5";
const OUT = new URL("../app/latest-release.json", import.meta.url);
const LIST_OUT = new URL("../app/releases.json", import.meta.url);
const KEEP = 3;

export function parseRelease(release) {
  const body = String(release.body ?? "").replace(/\r\n/g, "\n");
  const lines = body.split("\n").map((line) => line.trim());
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
    // the ZIP for ChatGPT and the Claude apps; without one, the release page
    zip: release.assets?.find((asset) => /^fskill-[\d.]+\.zip$/.test(asset.name))?.browser_download_url ?? release.html_url ?? "https://github.com/redsandr/fskill/releases/latest",
    publishedAt: release.published_at ?? "",
  };
}

export function newestPublished(releases) {
  return releases.filter((r) => !r.draft && !r.prerelease && r.tag_name).slice(0, KEEP).map(parseRelease);
}

async function main() {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "fskill-showcase-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(API, { headers });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const list = newestPublished(await response.json());
    if (!list.length || !list[0].version || !list[0].headline) throw new Error("no release with a tag and summary line");
    await writeFile(LIST_OUT, JSON.stringify(list, null, 2) + "\n");
    await writeFile(OUT, JSON.stringify(list[0], null, 2) + "\n");
    console.log(`What's new: ${list.map((r) => r.version).join(", ")}`);
  } catch (error) {
    const kept = JSON.parse(await readFile(OUT, "utf8"));
    console.warn(`What's new: kept ${kept.version} (${error.message})`);
  }
}

main();
