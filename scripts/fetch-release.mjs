// Writes app/latest-release.json from the latest fskill release on GitHub before each build.
// If GitHub cannot be reached, the committed file stays as it is and the build continues.
import { readFile, writeFile } from "node:fs/promises";

const API = "https://api.github.com/repos/redsandr/fskill/releases/latest";
const OUT = new URL("../app/latest-release.json", import.meta.url);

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
    publishedAt: release.published_at ?? "",
  };
}

async function main() {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "fskill-showcase-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(API, { headers });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const data = parseRelease(await response.json());
    if (!data.version || !data.headline) throw new Error("the release has no tag or summary line");
    await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
    console.log(`What's new: ${data.version} — ${data.headline}`);
  } catch (error) {
    const kept = JSON.parse(await readFile(OUT, "utf8"));
    console.warn(`What's new: kept ${kept.version} (${error.message})`);
  }
}

main();
