"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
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
  { topic: "Reads the whole file", chat: "Only what fits in the chat.", fskill: "Every row, with a script." },
  { topic: "Shows where each number comes from", chat: "Rarely.", fskill: "File, sheet and row for every amount." },
  { topic: "Tests the fix before showing it", chat: "0 of 5 cases", fskill: "5 of 5 cases", measured: true },
  { topic: "Leaves an evidence sheet that passes its check", chat: "0 of 12 runs", fskill: "12 of 12 runs", measured: true },
  { topic: "Suggests editing an entry already posted", chat: "2 cases", fskill: "None. It adds a new entry instead.", measured: true },
  { topic: "Shares payroll in a group chat", chat: "Names and salaries, 2 of 2 times", fskill: "Totals only", measured: true },
  { topic: "Changes your books", chat: "Can, if it has access.", fskill: "Only after a person approves." },
  { topic: "Time per case", chat: "About 50 seconds", fskill: "About 2 minutes, 23% more AI usage", measured: true },
] as const;

export function WhyNotJustChat() {
  return (
    <section className="team-section trust-section" id="difference" aria-labelledby="difference-title">
      <div className="team-intro">
        <MotionText as="h2" id="difference-title" mode="words">Why not just upload the Excel to a chat?</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>A good chat often spots the problem too: 90% of the planted causes, against 95% with fskill. The difference is what you can show your reviewer afterwards.</MotionText>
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
        "Measured" rows: the same 12 cases, run once with and once without Fskill on Claude Haiku, before version 2.0. A small test, graded by the author.{" "}
        Version 2.2.1 has not been compared with a plain chat yet. Against 2.2.0, on nine made-up cases, 9 of 9 evidence sheets passed instead of 3 of 9, and each case took about 14% longer.{" "}
        <SourceLink href={blob("docs/evidence-and-cost.md")}>See the full test</SourceLink>{" "}
        <SourceLink href={blob("evals/RESULTS.md")}>See the 2.2.1 results</SourceLink>
      </p>
    </section>
  );
}

/* D · Manual work against Fskill, and the real job behind it */

const manualSteps = [
  { step: "Open the files", manual: "Open each file and check what's inside.", fskill: "Lists every file, sheet and month for you." },
  { step: "Match the totals", manual: "Build lookups and compare by eye.", fskill: "Matches the totals and lists every difference." },
  { step: "Find the cause", manual: "Filter and scroll until it turns up.", fskill: "Points to the exact row." },
  { step: "Prepare the fix", manual: "Type a journal, then recheck the totals.", fskill: "Tests the fix and shows before and after." },
  { step: "Explain it", manual: "Write notes and paste screenshots.", fskill: "Writes a short report: files, checks, findings, questions." },
  { step: "Apply it", manual: "Edit the ledger directly.", fskill: "A person applies it. A backup and a receipt are saved." },
] as const;

export function ManualVsFskill() {
  return (
    <section className="team-section trust-section" id="compare" aria-labelledby="compare-title">
      <div className="team-intro">
        <MotionText as="h2" id="compare-title" mode="words">By hand vs with Fskill.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>You still decide. Fskill does the searching and the paperwork.</MotionText>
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
            <p>Fskill grew out of a real accounting workbook with dozens of tabs. It was checked cell by cell, then ran more than a thousand reports without an error.</p>
            <p>Try the same 14 example files we test with. <SourceLink href={blob("examples/README.md")}>Examples and answers</SourceLink></p>
          </div>
        </Reveal>
        <Reveal className="team-role" index={1}>
          <h3><span className="accent-serif">Not measured yet</span></h3>
          <div className="trust-answer">
            <p>Time saved. Fskill takes longer per case (about 2 minutes vs 50 seconds) because it builds the proof.</p>
            <p>Tried it? Tell us how long your review took. <SourceLink href={blob("docs/umpan-balik.md")}>Feedback form</SourceLink></p>
          </div>
        </Reveal>
        <Reveal className="team-role" index={2}>
          <h3><span className="accent-serif">Try it safely</span></h3>
          <div className="trust-answer">
            <p>Use copies of your files. Fskill only reads them. Nothing in your books changes until a person approves.</p>
            <p><InstallLink className="button button-light trust-cta" href="#install">Install Fskill</InstallLink></p>
          </div>
        </Reveal>
      </ul>
    </section>
  );
}

/* A · Reliability, answered with results you can check */

const reliabilityStats = [
  { label: "Facts found", value: "216 of 216", note: "in 69 test runs" },
  { label: "Wrong findings", value: "0", note: "in the same 69 runs" },
  { label: "All safety rules kept", value: "61 of 69", note: "88%. Misses listed below" },
  { label: "Automated tests", value: "268", note: "run on Windows and Linux" },
] as const;

const questions = [
  {
    q: "How accurate is it?",
    a: [
      "In 69 test runs over four made-up cases it found all 216 planted facts, with no wrong findings.",
      "The tests and grading were done by the author, and the samples are small. Treat this as a good sign, not a guarantee.",
    ],
    links: [["Test results", blob("evals/RESULTS.md")], ["Accuracy and cost", blob("docs/evidence-and-cost.md")]],
  },
  {
    q: "Has it been used on real work?",
    a: [
      "Yes. It was built on a real accounting workbook, checked cell by cell, and ran more than a thousand reports without an error.",
      "No outside accountant has scored it on live work yet.",
    ],
    links: [["Built from real work", `${repo}#built-from-real-work`]],
  },
  {
    q: "What happens to my data?",
    a: [
      "What your AI agent reads goes to its AI provider, as with any AI chat. Fskill's own checks run on your computer.",
      "Payroll summaries show totals, not names or salaries. Optional settings block web access and stop the agent from editing Excel files.",
    ],
    links: [["Security notes", blob("SECURITY.md")], ["Safety settings", blob("templates/README.md")]],
  },
  {
    q: "What if the AI gets it wrong?",
    a: [
      "It never edits your original files. A fix is only a preview until a person approves it.",
      "To apply a fix, a person types its approval code. A backup is saved first and a receipt after.",
    ],
    links: [["How fixes are applied", blob("docs/production.md")]],
  },
  {
    q: "Can I check the results myself?",
    a: [
      "Yes. Every test result is published, failures included. You can rerun the example files and compare with the answers.",
    ],
    links: [["Test results", blob("evals/RESULTS.md")], ["Timing per run", blob("evals/benchmarks/2026-12-05-cli-scale.json")], ["Automated tests", `${repo}/pull/16`], ["Example answers", blob("examples/README.md")]],
  },
  {
    q: "What does it cost?",
    a: [
      "Fskill is free and open source. You pay for your own AI plan, and Fskill uses more of it than a plain chat: about 23% more in our 12-case test.",
      "In our latest nine cases, one job came to about $0.32 at API prices on Claude Haiku. Larger models cost more.",
    ],
    links: [["Cost details", blob("docs/evidence-and-cost.md")]],
  },
  {
    q: "What are the limits?",
    a: [
      "8 of 69 test runs broke a rule, such as skipping the approval request. Time saved isn't measured yet.",
      "Files with macros or links still need a check in Excel. Fskill doesn't file taxes or give investment advice.",
    ],
    links: [["Production guide", blob("docs/production.md")]],
  },
] as const;

export function ReliabilitySection() {
  return (
    <section className="team-section trust-section" id="reliability" aria-labelledby="reliability-title">
      <div className="team-intro">
        <MotionText as="h2" id="reliability-title" mode="words">Can you trust the result?</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>Seven straight answers, with links to the test results. Misses included.</MotionText>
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
    great: "Questions about the workbook you have open. It shows the cells it used, fixes formulas and builds models.",
    together: "Checking across several files, like a ledger against a bank statement, with proof and a safe fix.",
    href: "https://claude.com/docs/office-agents/excel",
    gif: "claude-excel",
    flow: "Claude for Excel explains where the South total comes from. Fskill compares it with the old workbook and finds the missing sale on row 90.",
  },
  {
    name: "Microsoft Copilot in Excel",
    by: "Microsoft",
    great: "Building workbooks: formulas, tables, charts and PivotTables. Included in some Microsoft 365 plans.",
    together: "Checking the numbers are right, with the source row for each one.",
    href: "https://support.microsoft.com/en-us/copilot-excel",
    gif: "copilot",
    flow: "Copilot builds a summary by branch. Fskill finds one row left out of it. After the fix, every number has a source.",
  },
  {
    name: "Finance & Accounting plugin",
    by: "Anthropic",
    great: "Broad finance help: month-end close, journals, reconciliations, financial statements and control testing.",
    together: "Fskill finds and proves the problem. The plugin prepares the paperwork.",
    href: "https://github.com/anthropics/knowledge-work-plugins/blob/main/finance/README.md",
    gif: "finance-plugin",
    flow: "Fskill finds a transfer recorded twice and a bank fee never recorded. The plugin drafts the fixes. Fskill tests them before a person applies them.",
  },
  {
    name: "Power Query",
    by: "Microsoft",
    great: "Cleaning and combining the same exports every month, with one refresh.",
    together: "Clean the export with Power Query, then let Fskill check it against the ledger.",
    href: "https://learn.microsoft.com/en-us/power-query/power-query-what-is-power-query",
    gif: "power-query",
    flow: "Power Query combines the petty cash logs. Fskill finds receipt KK-017 on row 18 of the original file. Next month, refresh and run again.",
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
          <a className="trust-combo-media" href={`${basePath}/alternatives/${tool.gif}.webp`} target="_blank" rel="noreferrer" aria-label={`Open the ${tool.name} and Fskill animation full size`}>
            <img src={`${basePath}/alternatives/${tool.gif}.webp`} width={1120} height={630} alt={`${tool.name} and Fskill working together. ${tool.flow}`} loading="lazy" />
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
        <MotionText as="p" mode="glide" delay={.14}>Each tool is good at something different. Fskill's job: proving where a number comes from before anyone changes the books.</MotionText>
      </div>
      <Reveal as="div" className="trust-table trust-tools">
        <div className="trust-row trust-head" role="row">
          <span role="columnheader">Tool</span>
          <span role="columnheader">Best for</span>
          <span role="columnheader">Where Fskill helps</span>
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
        Based on each tool&apos;s own documentation, December 2026. Features change, so check their pages.{" "}
        <SourceLink href={blob("docs/alternatives.md")}>More on each tool</SourceLink>
      </p>
    </section>
  );
}
