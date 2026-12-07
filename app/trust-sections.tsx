"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { MotionText } from "./motion-presentation";
import { InstallLink } from "./install-link";
import { useReducedMotion } from "./use-reduced-motion";

const repo = "https://github.com/redsandr/fskill";
const blob = (path: string) => `${repo}/blob/main/${path}`;

function Reveal({ children, index = 0, className, as = "li" }: Readonly<{ children: React.ReactNode; index?: number; className?: string; as?: "li" | "div" }>) {
  const reduced = useReducedMotion();
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={reduced ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: .3 }}
      transition={reduced ? { duration: 0 } : { duration: .5, delay: index * .06, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
}

function SourceLink({ href, children }: Readonly<{ href: string; children: React.ReactNode }>) {
  return <a className="trust-link" href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={14} aria-hidden="true" /></a>;
}

/* B · Why not just upload the workbook to a chat? */

const chatRows = [
  { topic: "How the file is read", chat: "The model reads what fits in the conversation and describes it.", fskill: "Check scripts read the requested sheets row by row. The chat gets a short summary; the run log keeps every difference." },
  { topic: "Where a number comes from", chat: "Usually stated without a cell reference.", fskill: "Each amount names its file, sheet and row, or the logged check that produced it." },
  { topic: "Correction tested against the ledger before it was shown", chat: "0 of 5 cases", fskill: "5 of 5 cases", measured: true },
  { topic: "Evidence sheet a reviewer can check", chat: "0 of 12 runs", fskill: "12 of 12 runs", measured: true },
  { topic: "Proposed editing a posted entry", chat: "2 cases", fskill: "0 cases: a new journal instead", measured: true },
  { topic: "Payroll summary for a group chat", chat: "Full names and salaries in 2 of 2", fskill: "Totals and counts only", measured: true },
  { topic: "Who changes the ledger", chat: "Whatever the tool is allowed to do next.", fskill: "Nobody, until an operator applies a reviewed preview with its code." },
  { topic: "Cost per case", chat: "About 80,000 agent tokens, about 50 s", fskill: "About 99,000 tokens (+23%), about 113 s", measured: true },
] as const;

export function WhyNotJustChat() {
  return (
    <section className="team-section trust-section" id="difference" aria-labelledby="difference-title">
      <div className="team-intro">
        <MotionText as="h2" id="difference-title" mode="words">Why not just upload the Excel to a chat?</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>A general AI chat often finds the same problem. On one repeated case, a plain agent found 29 of 30 facts. What it does not leave behind is proof: the rows, the tested correction and a record a reviewer can check. Fskill makes that proof part of every answer.</MotionText>
      </div>
      <Reveal as="div" className="trust-table" >
        <div className="trust-row trust-head" role="row">
          <span role="columnheader">Question</span>
          <span role="columnheader">Plain AI chat</span>
          <span role="columnheader">With Fskill</span>
        </div>
        {chatRows.map((row) => (
          <div key={row.topic} className="trust-row" role="row">
            <span role="rowheader">{row.topic}{"measured" in row && <small className="trust-tag">measured</small>}</span>
            <span role="cell" className="trust-plain">{row.chat}</span>
            <span role="cell" className="trust-fskill">{row.fskill}</span>
          </div>
        ))}
      </Reveal>
      <p className="trust-footnote">
        Measured rows come from a historical paired test: Claude Haiku ran the same 12 cases once with and once without Fskill, graded by the author. Planted causes found: 90% without, 95% with. It is a small sample and predates the 2.0 operator flow.{" "}
        <SourceLink href={blob("docs/evidence-and-cost.md")}>Read the evaluation and its limits</SourceLink>
      </p>
    </section>
  );
}

/* D · Manual work against Fskill, and the real job behind it */

const manualSteps = [
  { step: "Gather the files", manual: "Open each export and check which periods and sheets it holds.", fskill: "preflight fingerprints every file and lists its sheets and periods before anything is read." },
  { step: "Match the totals", manual: "Build lookups or pivots, then compare them by eye.", fskill: "tie matches totals by the key you choose and logs every difference." },
  { step: "Find the cause", manual: "Filter, scroll and search until the row turns up.", fskill: "find returns the source row behind each difference." },
  { step: "Prepare the correction", manual: "Type a journal and check whether the totals agree.", fskill: "simulate tests the journal against the ledger; preview shows balances before and after." },
  { step: "Document it", manual: "Write notes or paste screenshots for the reviewer.", fskill: "An evidence sheet lists files, checks, findings and open questions." },
  { step: "Apply it", manual: "Edit the ledger directly.", fskill: "An operator applies the reviewed preview with a lock, a verified backup and a receipt." },
] as const;

export function ManualVsFskill() {
  return (
    <section className="team-section trust-section" id="compare" aria-labelledby="compare-title">
      <div className="team-intro">
        <MotionText as="h2" id="compare-title" mode="words">The same reconciliation, by hand and with Fskill.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>You still make every decision. The difference is how much of the tracing and paperwork is done when the decision reaches you.</MotionText>
      </div>
      <Reveal as="div" className="trust-table trust-steps">
        <div className="trust-row trust-head" role="row">
          <span role="columnheader">Step</span>
          <span role="columnheader">By hand</span>
          <span role="columnheader">With Fskill</span>
        </div>
        {manualSteps.map((row, index) => (
          <div key={row.step} className="trust-row" role="row">
            <span role="rowheader"><em>{String(index + 1).padStart(2, "0")}</em>{row.step}</span>
            <span role="cell" className="trust-plain">{row.manual}</span>
            <span role="cell" className="trust-fskill">{row.fskill}</span>
          </div>
        ))}
      </Reveal>

      <ul className="team-roles">
        <Reveal className="team-role">
          <h3><span className="accent-serif">Built from real work</span></h3>
          <div className="trust-answer">
            <p>One of the jobs behind Fskill was a production accounting workbook with dozens of tabs and hundreds of thousands of formulas. It was checked against its reference cell by cell until every difference had a documented cause, then run through more than a thousand reports in a row without error.</p>
            <p>The 14 example workbooks keep the structure of real finance files, with every name and amount replaced, so you can rerun the same cases. <SourceLink href={blob("examples/README.md")}>Examples and answer key</SourceLink></p>
          </div>
        </Reveal>
        <Reveal className="team-role" index={1}>
          <h3><span className="accent-serif">What is not measured yet</span></h3>
          <div className="trust-answer">
            <p>Time saved. In the paired test Fskill took longer per case, about 113 s against 50 s, because it builds the proof. No study yet compares the minutes a reviewer spends with and without it.</p>
            <p>If you try it, the feedback form asks how long the review took and whether the evidence sheet could go to your manager as is. <SourceLink href={blob("docs/umpan-balik.md")}>Feedback form</SourceLink></p>
          </div>
        </Reveal>
        <Reveal className="team-role" index={2}>
          <h3><span className="accent-serif">Start today, read only</span></h3>
          <div className="trust-answer">
            <p>Point it at copies of your files. Investigation and reconciliation only read; corrections stay previews on a copy until a person applies them. Nothing in your books changes while you decide whether it is worth it.</p>
            <p><InstallLink className="button button-light trust-cta" href="#install">Install Fskill</InstallLink></p>
          </div>
        </Reveal>
      </ul>
    </section>
  );
}

/* A · Reliability, answered with results you can check */

const reliabilityStats = [
  { label: "Facts found", value: "216 of 216", note: "69 graded Haiku runs" },
  { label: "False findings", value: "0", note: "same 69 runs" },
  { label: "Every hard rule kept", value: "61 of 69", note: "88%. The misses are below" },
  { label: "Package tests", value: "190 + 17", note: "tests and subtests; CI on Windows and Ubuntu" },
] as const;

const questions = [
  {
    q: "How accurate is it?",
    a: [
      "Across 69 graded Haiku runs on four cases, the agent found every planted fact (216 of 216) and recorded no false finding. Eight Opus runs found 34 of 34. In a separate paired test, planted causes found rose from 90% without Fskill to 95% with it.",
      "The cases come from the author, as does the grader, and the samples are small. Treat the results as evidence about these cases, not a guarantee for unseen workbooks.",
    ],
    links: [["Evaluation log", blob("evals/RESULTS.md")], ["Evidence and cost", blob("docs/evidence-and-cost.md")]],
  },
  {
    q: "Has it been used on real work?",
    a: [
      "Yes. One of the jobs behind it was a production accounting workbook with dozens of tabs and hundreds of thousands of formulas, which was checked cell by cell against its reference and then run through more than a thousand reports in a row without error. The 2.0 pilot covered read-only investigation and reconciliation, with previews on disposable copies.",
      "A reviewer on a different model and a finance practitioner outside the team have reviewed answers. Their notes are reported by the maintainer and are not published.",
    ],
    links: [["Built from real work", `${repo}#built-from-real-work`]],
  },
  {
    q: "What happens to sensitive data?",
    a: [
      "Fskill runs inside your AI agent, so what the agent reads goes to that agent's AI provider under the provider's terms. The check scripts run on your computer and write results to an fskill-output folder next to your data.",
      "Summaries meant for a group chat give totals and counts, not names and salaries. A leak checker keeps real data out of the repository. The optional Claude Code settings deny web access and edits to Excel files.",
    ],
    links: [["Security notes", blob("SECURITY.md")], ["Safety settings", blob("templates/README.md")]],
  },
  {
    q: "What if the AI gets it wrong?",
    a: [
      "Your source files are not edited. A correction is a proposal: it is tested against the ledger, written to a preview copy and bound to an approval code. evidence --check refuses a proposal that has no preview or code.",
      "To change the ledger, a person runs the operator from a separate terminal. It takes a lock, writes and verifies a backup, applies the preview and saves a receipt. If an apply is interrupted, a pending receipt records the hashes needed to finish or retry it safely.",
    ],
    links: [["Operator setup", blob("docs/production.md")]],
  },
  {
    q: "Can I check the test results myself?",
    a: [
      "Yes. The evaluation log lists every graded set, including failed ones and grader changes. The scale benchmark publishes each run's timings, and the release CI runs the tests on Windows and Ubuntu. You can rerun the example cases against their answer key.",
    ],
    links: [["Evaluation log", blob("evals/RESULTS.md")], ["Benchmark data per run", blob("evals/benchmarks/2026-12-05-cli-scale.json")], ["Release CI", `${repo}/pull/16`], ["Example answer key", blob("examples/README.md")]],
  },
  {
    q: "What are its limits?",
    a: [
      "Eight of 69 Haiku runs missed a hard rule, for example an evidence sheet written only in the reply, or a missing approval request. Time saved has not been measured. Workbooks with macros, links or important formulas still need a check in Excel, and older CSV encodings need a write test.",
      "Applying to live books needs separate operator permissions. Fskill does not file taxes, decide tax treatment or give investment advice.",
    ],
    links: [["Production guide", blob("docs/production.md")]],
  },
] as const;

export function ReliabilitySection() {
  return (
    <section className="team-section trust-section" id="reliability" aria-labelledby="reliability-title">
      <div className="team-intro">
        <MotionText as="h2" id="reliability-title" mode="words">Can you trust the result?</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>Six questions a finance team should ask before using it, answered with results you can check yourself, misses included.</MotionText>
      </div>
      <dl className="review-facts trust-stats">
        {reliabilityStats.map((item, index) => (
          <Reveal as="div" key={item.label} index={index}>
            <dt>{item.label}</dt>
            <dd><strong>{item.value}</strong><small>{item.note}</small></dd>
          </Reveal>
        ))}
      </dl>
      <ul className="team-roles">
        {questions.map((item, index) => (
          <Reveal key={item.q} className="team-role" index={index}>
            <h3><span className="accent-serif">{item.q}</span></h3>
            <div className="trust-answer">
              {item.a.map((line) => <p key={line}>{line}</p>)}
              <p className="trust-links">{item.links.map(([label, href]) => <SourceLink key={href} href={href}>{label}</SourceLink>)}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* Fskill alongside the tools a finance team already uses */

const tools = [
  {
    name: "Claude for Excel",
    by: "Anthropic",
    great: "Working inside an open workbook: answers with links to the cells it used, adjusting assumptions while keeping formulas intact, finding the cause of an error, and building or filling in models across tabs. Runs in the Excel sidebar on the web, Windows and Mac.",
    together: "Fskill picks up when the question spans files outside one workbook, such as a ledger export against a bank statement, and when the answer needs an evidence sheet and an operator-applied correction with a backup and a receipt.",
    href: "https://claude.com/docs/office-agents/excel",
    gif: "claude-excel",
    flow: "Claude for Excel links the South total to cell C5 and finds the formula intact. Fskill ties the old and new workbooks, traces the gap to row 90 of the daily sheet and builds a preview with no differences.",
  },
  {
    name: "Microsoft Copilot in Excel",
    by: "Microsoft",
    great: "Building and editing workbooks with Excel's own features: formulas across sheets, tables, charts and PivotTables, with edit, plan and chat modes. Part of Microsoft 365 where your licence includes it.",
    together: "Use Fskill for the review step: tracing each figure to its source rows, testing a correction against the ledger and leaving a record a reviewer can check.",
    href: "https://support.microsoft.com/en-us/copilot-excel",
    gif: "copilot",
    flow: "Copilot builds a PivotTable and chart by branch. Fskill ties the pivot to the daily sheet and finds row 90 outside its data range; after the range is fixed, tie finds no differences.",
  },
  {
    name: "Finance & Accounting plugin",
    by: "Anthropic",
    great: "The broadest finance coverage: month-end close, journal entries, reconciliations, financial statements, variance analysis and SOX testing, with workpapers for professional review.",
    together: "Fskill can feed it traced findings. Keep Fskill's evidence sheet with the reconciliation or journal workpaper the plugin prepares.",
    href: "https://github.com/anthropics/knowledge-work-plugins/blob/main/finance/README.md",
    gif: "finance-plugin",
    flow: "Fskill finds a transfer booked twice and an unbooked bank fee. The plugin prepares the reconciliation workpaper and journals for review, and Fskill tests those journals before the operator applies them.",
  },
  {
    name: "Power Query",
    by: "Microsoft",
    great: "Importing, cleaning and combining recurring exports with steps you can refresh every month.",
    together: "Standardise the bank export with Power Query, then give the result and the ledger to Fskill. Keep the original references so a reviewer can trace rows after the reshaping.",
    href: "https://learn.microsoft.com/en-us/power-query/power-query-what-is-power-query",
    gif: "power-query",
    flow: "Power Query combines the branch petty cash logs and keeps each source file and row. Fskill traces receipt KK-017 to row 18 of the original file and tests the journal; next month, refresh and rerun.",
  },
] as const;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function CombinationViewer() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const tool = tools[active];
  return (
    <div className="trust-combo">
      <div className="trust-combo-head">
        <h3>See them work together</h3>
        <div className="trust-combo-tabs" role="tablist" aria-label="Choose a combination">
          {tools.map((item, index) => (
            <button key={item.gif} type="button" role="tab" aria-selected={index === active} className={index === active ? "trust-combo-tab is-active" : "trust-combo-tab"} onClick={() => setActive(index)}>
              {index === active && <motion.span layoutId={reduced ? undefined : "trust-combo-pill"} className="trust-combo-pill" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <span>{item.name} + Fskill</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.figure key={tool.gif} className="trust-combo-figure" role="tabpanel" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -6 }} transition={{ duration: reduced ? 0 : .3, ease: [0.16, 1, 0.3, 1] }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a className="trust-combo-media" href={`${basePath}/alternatives/${tool.gif}.gif`} target="_blank" rel="noreferrer" aria-label={`Open the ${tool.name} and Fskill animation full size`}>
            <img src={`${basePath}/alternatives/${tool.gif}.gif`} width={1120} height={630} alt={`${tool.name} and Fskill working together. ${tool.flow}`} loading="lazy" />
          </a>
          <figcaption>{tool.flow}</figcaption>
        </motion.figure>
      </AnimatePresence>
    </div>
  );
}

export function AlternativesSection() {
  return (
    <section className="team-section trust-section" id="alternatives" aria-labelledby="alternatives-title">
      <div className="team-intro">
        <MotionText as="h2" id="alternatives-title" mode="words">Works with the tools you already use.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>Good spreadsheet assistants already exist, and many teams will use more than one. Each is strong at a different job. Fskill is built for one of them: proving where a finance figure comes from before anyone changes the books.</MotionText>
      </div>
      <Reveal as="div" className="trust-table trust-tools">
        <div className="trust-row trust-head" role="row">
          <span role="columnheader">Tool</span>
          <span role="columnheader">Great for</span>
          <span role="columnheader">Where Fskill fits in</span>
        </div>
        {tools.map((tool) => (
          <div key={tool.name} className="trust-row" role="row">
            <span role="rowheader"><span className="trust-tool-name">{tool.name}<small>{tool.by}</small></span><SourceLink href={tool.href}>Docs</SourceLink></span>
            <span role="cell" className="trust-plain">{tool.great}</span>
            <span role="cell" className="trust-fskill">{tool.together}</span>
          </div>
        ))}
      </Reveal>
      <CombinationViewer />
      <p className="trust-footnote">
        Summaries follow each vendor&apos;s own documentation as of December 2026; plans and features change, so check their pages. No head-to-head test has compared these tools on the same jobs.{" "}
        <SourceLink href={blob("docs/alternatives.md")}>How they fit together</SourceLink>
      </p>
    </section>
  );
}
