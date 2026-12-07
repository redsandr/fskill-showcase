# Fskill showcase

The public website for [Fskill](https://github.com/redsandr/fskill), a finance skill for AI agents. Fskill traces ledger and bank figures to their source rows, checks journals, and prepares corrections. Nothing changes until a person approves it.

**Live site:** [fskill-umber.vercel.app](https://fskill-umber.vercel.app) · mirror on [GitHub Pages](https://redsandr.github.io/fskill-showcase/)

![The showcase home page: "Every Number Traceable"](.github/readme/hero.webp)

## What the site shows

A finance reader should be able to see what Fskill does, and decide whether to trust it, without installing anything.

| Section | What a visitor gets |
|---|---|
| **Try Fskill in action** | A full review they can play in the browser. It follows three cases (workbook comparison, petty cash, duplicate sale) from the question to the source rows, the checks, the preview and the operator-applied correction with its receipt. |
| **Why not just upload the Excel to a chat?** | A plain AI chat and Fskill compared, row by row. Each measured row links to the test behind it. |
| **Works with the tools you already use** | Claude for Excel, Copilot in Excel, the Finance & Accounting plugin and Power Query. Each has an animation of it working together with Fskill. |
| **What's new** | The three newest Fskill releases, read from GitHub at build time. |
| **Workflow and case map** | The steps of a review, and the finance jobs Fskill covers. |
| **Manual vs Fskill** | The same review done by hand and with Fskill. Time saved has not been measured yet, and the site says so. |
| **Reliability** | Pooled evaluation results, the test suite, and where to read the raw runs. |
| **Install** | Four ways in: a message to paste to your agent, `npx skills add`, the Python installer, or a zip. |

Each case also has its own page under `/features/<slug>/`: `source-records`, `missing-transaction`, `verification`, `correction-review`, `approval`, `month-end-close`, `workbook-migration` and `duplicate-sale`.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/demo.webp" alt="The in-browser demo after a correction is applied with a receipt"></td>
    <td width="50%"><img src=".github/readme/difference.webp" alt="Comparison table of a plain AI chat and Fskill"></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/readme/alternatives.webp" alt="Table of other spreadsheet tools and where Fskill fits in"></td>
    <td width="50%" align="center"><img src=".github/readme/mobile.webp" alt="The home page on a phone" width="190"></td>
  </tr>
</table>

### How the copy is written

- **Every number on the page can be checked.** Test results link to the file in the Fskill repository that produced them. If a figure has not been measured, the page says so.
- **Other tools are described fairly.** Their summaries follow each vendor's own documentation and link to it. The site shows where Fskill fits next to them, not why they fall short.

## Run it locally

You need Node.js 24 (the version the deploy workflow uses).

```powershell
npm ci
```

```powershell
npm run dev
```

The site opens at http://localhost:3000.

To build the static site into `out/`:

```powershell
npm run build
```

Before each build, `prebuild` runs two scripts that read from the Fskill repository on GitHub:

- `scripts/fetch-release.mjs` writes the three newest releases to `app/releases.json` and `app/latest-release.json`.
- `scripts/fetch-agents.mjs` writes the agents the installer supports to `app/install-agents.json`.

If GitHub cannot be reached, the committed files are kept and the build carries on. Set `GITHUB_TOKEN` to avoid the API rate limit.

## Project layout

| Path | What it holds |
|---|---|
| `app/page.tsx` | The home page: section order, navigation, install methods |
| `app/finance-conversation.tsx`, `app/mobile-demo.tsx`, `app/demo-scenarios.ts` | The playable demo, on desktop and mobile, and its three cases |
| `app/trust-sections.tsx` | Why not just chat, other tools, manual vs Fskill, reliability |
| `app/features/` | The `/features/<slug>/` case pages |
| `app/globals.css` | All styles and colour tokens |
| `public/alternatives/` | The four tool-plus-Fskill animations, made by `tools/demos/alternatif.py` in the Fskill repository |
| `scripts/` | The prebuild data scripts |
| `.github/workflows/pages.yml` | The GitHub Pages deploy |

Built with Next.js (static export), React, [Motion](https://motion.dev), [Lenis](https://lenis.darkroom.engineering) and [Phosphor Icons](https://phosphoricons.com).

## Deployment

- **Vercel** builds every push and posts a preview link on each pull request. The production site is [fskill-umber.vercel.app](https://fskill-umber.vercel.app).
- **GitHub Pages** is published by the `Publish showcase` workflow. It runs on every push to `main`, once a day so What's new follows the latest release, and on demand. The workflow sets `NEXT_PUBLIC_BASE_PATH` to `/fskill-showcase`, because Pages serves the site from a subfolder.

If a Pages deploy fails with "Deployment failed, try again later", start the workflow again from the **Actions** tab, or run:

```powershell
gh workflow run "Publish showcase" --ref main
```

"Re-run failed jobs" uploads a second Pages artifact for the same run, and that deploy fails too.

## Contributing

Issues and pull requests are welcome. Questions about Fskill itself, such as how it works, bugs, or results on your own files, belong in the [Fskill repository](https://github.com/redsandr/fskill/issues).
