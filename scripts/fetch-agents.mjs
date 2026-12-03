// Writes app/install-agents.json from the agent table in fskill's installer before each build.
// If GitHub cannot be reached, the committed file stays as it is and the build continues.
import { readFile, writeFile } from "node:fs/promises";

const SOURCE = "https://raw.githubusercontent.com/redsandr/fskill/main/tools/install.py";
const OUT = new URL("../app/install-agents.json", import.meta.url);

export function parseAgents(installer) {
  const table = installer.slice(installer.indexOf("AGENTS = {"), installer.indexOf("\n}", installer.indexOf("AGENTS = {")));
  const agents = [...table.matchAll(/'([a-z0-9-]+)':\s*\('[^']*',\s*'[^']*',\s*'([^']+)'\)/g)].map(([, id, label]) => ({ id, label }));
  return agents.sort((a, b) => a.label.localeCompare(b.label, "en", { sensitivity: "base" }));
}

async function main() {
  try {
    const response = await fetch(SOURCE, { headers: { "User-Agent": "fskill-showcase-build" } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const agents = parseAgents(await response.text());
    if (agents.length < 3 || !agents.some((agent) => agent.id === "claude-code")) throw new Error("the agent table could not be read");
    await writeFile(OUT, JSON.stringify(agents, null, 2) + "\n");
    console.log(`Install agents: ${agents.length} from the fskill installer`);
  } catch (error) {
    const kept = JSON.parse(await readFile(OUT, "utf8"));
    console.warn(`Install agents: kept ${kept.length} (${error.message})`);
  }
}

main();
