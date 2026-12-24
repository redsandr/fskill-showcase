# Fskill showcase

The public website for [Fskill](https://github.com/redsandr/fskill), a finance skill for AI agents. Fskill traces ledger and bank figures to their source rows, checks journals, and prepares corrections. Nothing changes until a person approves it.

**Live site:** [fskill-umber.vercel.app](https://fskill-umber.vercel.app) · mirror on [GitHub Pages](https://redsandr.github.io/fskill-showcase/)

![The showcase home page: "Every Number Traceable"](.github/readme/hero.webp)

## What the site shows

A finance reader should be able to see what Fskill does, and decide whether to trust it, without installing anything.

| Section | What a visitor gets |
|---|---|
| **Pick a question. See the answer.** | A demo with three everyday questions. Two clicks lead from the files to the rows behind the difference and a tested fix. |
| **Sound familiar?** | Six situations in the words a finance team uses, each with an example. |
| **How to use it** | Three steps and a 22-second animation. |
| **Watch a full review** | A playable copy of a whole review: question, source rows, checks and approval, on desktop and on a phone. |
| **Why not just upload the Excel to a chat?** | A plain AI chat and Fskill side by side, with the measured rows marked. |
| **Can you trust the result?** | Seven straight answers about accuracy, real use, safety, data, cost and limits. |
| **Which app do you use?** | Install steps for ChatGPT, Claude, Claude Code, Codex or another agent: a ZIP, a message to paste, or a command. |
| **Want to know more?** | The way into the detailed sections below it. The main points come first, up to the install steps. |
| **What you can check** | Four finance jobs, each with an animated example. |
| **From difference to approval** | The five steps of a review, one by one. |
| **Works with the tools you already use** | What Fskill adds to Claude for Excel, Copilot in Excel, the Finance & Accounting plugin and Power Query, each with an animation. |

Each case also has its own page under `/features/<slug>/`: `source-records`, `missing-transaction`, `verification`, `correction-review`, `approval`, `month-end-close`, `workbook-migration` and `duplicate-sale`.

<table>
  <tr>
    <td width="68%"><img src=".github/readme/demo.webp" alt="The demo: two small tables with the rows behind the difference marked, and the answer below them"></td>
    <td width="32%" align="center"><img src=".github/readme/mobile.webp" alt="The home page on a phone"></td>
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

Before each build, `prebuild` runs three scripts:

- `scripts/check-demo.mjs` stops the build when the made-up numbers of the demo do not add up.
- `scripts/fetch-release.mjs` reads the Fskill repository on GitHub and writes the three newest releases to `app/releases.json` and `app/latest-release.json`.
- `scripts/fetch-agents.mjs` writes the agents the installer supports to `app/install-agents.json`.

If GitHub cannot be reached, the committed files are kept and the build carries on. Set `GITHUB_TOKEN` to avoid the API rate limit.

## Project layout

| Path | What it holds |
|---|---|
| `app/page.tsx` | The home page: all sections and their copy |
| `app/easy.tsx`, `app/easy.css` | The easy way in: demo, everyday situations and how to use it |
| `app/demo.tsx`, `app/demo-data.ts` | The easy demo and its three made-up cases |
| `app/full-review.tsx`, `app/desktop-demo.tsx`, `app/mobile-demo.tsx`, `app/demo-scenarios.ts` | The full review. It downloads when a visitor comes near it. |
| `app/review-map.tsx`, `app/trust-sections.tsx` | The five review steps, comparisons and trust answers |
| `app/motion-engine.tsx`, `app/motion-features.ts`, `app/motion-presentation.tsx` | The animation engine, loaded after the page itself, and the shared text animations |
| `app/walkthrough.tsx` | The how-to-use animation with its Play and Stop button |
| `app/site-header.tsx`, `app/link.tsx`, `app/install-link.tsx` | Header and links |
| `app/features/` | The `/features/<slug>/` case pages |
| `app/globals.css` | Colour tokens and the styles of all other sections |
| `public/demo/` | The how-to-use animation, drawn by `tools/demos/mulai.py` in the Fskill repository, in two sizes with a still image each |
| `public/alternatives/` | The four tool animations, drawn by `tools/demos/alternatif.py` in the Fskill repository |
| `scripts/` | The prebuild data scripts |
| `.github/workflows/pages.yml` | The GitHub Pages deploy |

Built with Next.js (static export), React, [Motion](https://motion.dev) for the animations, Lenis for smooth scrolling and Phosphor icons. Visitors who ask their system for less motion get a still page.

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
