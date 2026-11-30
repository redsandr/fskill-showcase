"use client";

import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { FinanceConversation } from "./finance-conversation";
import { BrandLink, HeroAtmosphere, MotionText } from "./motion-presentation";
import { SiteHeader } from "./site-header";
import { InstallLink } from "./install-link";
import { TypingAnimation } from "../components/ui/typing-animation";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent, PointerEvent, ReactNode } from "react";

type StoryKind = "trace" | "askboss" | "migration" | "duplicate";
type Story = Readonly<{
  kind: StoryKind;
  slug: string;
  title: string;
  description: string;
  steps: readonly string[];
  linkLabel: string;
}>;

const stories: readonly Story[] = [
  {
    kind: "trace",
    slug: "missing-transaction",
    title: "Trace a missing transaction",
    description: "See which source row exposes the gap, then review how a proposed correction is checked.",
    steps: ["Trace the gap", "Open the source row", "Review the correction"],
    linkLabel: "Explore the receipt review",
  },
  {
    kind: "askboss",
    slug: "month-end-close",
    title: "Agree on the close before work starts",
    description: "Askboss drafts a task list from the files. Edit it, approve it, and only approved tasks proceed.",
    steps: ["Draft the close list", "Edit the tasks", "Approve the work"],
    linkLabel: "Explore the close plan",
  },
  {
    kind: "migration",
    slug: "workbook-migration",
    title: "Know whether the new workbook is ready",
    description: "Compare branch and period totals, trace differences to source rows, and check them against the agreed finish line.",
    steps: ["Compare totals", "Trace a difference", "Check the finish line"],
    linkLabel: "Explore workbook migration",
  },
  {
    kind: "duplicate",
    slug: "duplicate-sale",
    title: "Review a duplicate before reversing it",
    description: "Match the sale entries, inspect the proposed reversal, and approve it before any change is applied.",
    steps: ["Match the entries", "Preview the reversal", "Wait for approval"],
    linkLabel: "Explore duplicate review",
  },
];

const installOptions = [
  { id: "claude-code", label: "Claude Code", description: "Install the skill for Claude Code.", featured: true },
  { id: "codex", label: "Codex", description: "Install the skill for Codex.", featured: true },
  { id: "antigravity", label: "Antigravity", description: "Install the skill for Antigravity.", featured: true },
  { id: "chatgpt", label: "ChatGPT", description: "Create a ZIP to upload in ChatGPT settings.", featured: false },
  { id: "cursor", label: "Cursor", description: "Install the skill for Cursor.", featured: false },
  { id: "opencode", label: "OpenCode", description: "Install the skill for OpenCode.", featured: false },
  { id: "gemini-cli", label: "Gemini CLI", description: "Install the skill for Gemini CLI.", featured: false },
] as const;
type InstallAgent = (typeof installOptions)[number]["id"];

function FloatingNavigation() {
  const linksRef = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<Readonly<{ x: number; width: number }> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function moveHighlight(event: PointerEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) {
    const container = linksRef.current;
    if (!container) return;
    const item = event.currentTarget.getBoundingClientRect();
    const parent = container.getBoundingClientRect();
    setHighlight({ x: item.left - parent.left, width: item.width });
  }

  return (
    <SiteHeader>
      <nav className="floating-nav" aria-label="Main navigation">
        <BrandLink href="#top" />
        <div
          className="nav-links"
          ref={linksRef}
          onPointerLeave={() => setHighlight(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHighlight(null);
          }}
        >
          <span
            aria-hidden="true"
            className={`nav-highlight${highlight ? " is-visible" : ""}`}
            style={highlight ? { width: highlight.width, transform: `translateX(${highlight.x}px)` } : undefined}
          />
          {[
            ["Demos", "#demos"],
            ["Workflow", "#workflow"],
            ["Install", "#install"],
          ].map(([label, href]) => (
            <a key={href} href={href} onPointerEnter={moveHighlight} onFocus={moveHighlight}>{label}</a>
          ))}
        </div>
        <a className="nav-repository" href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">
          GitHub
        </a>
        <InstallLink className="nav-install" href="#install">Install</InstallLink>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? "Close" : "Menu"}
        </button>
        <div className="mobile-menu" id="mobile-navigation" hidden={!mobileMenuOpen}>
          <a href="#demos" onClick={() => setMobileMenuOpen(false)}>Try the review</a>
          <a href="#stories" onClick={() => setMobileMenuOpen(false)}>Finance workflows</a>
          <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>Review process</a>
          <a href="#install" onClick={() => setMobileMenuOpen(false)}>Installation</a>
          <a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </nav>
    </SiteHeader>
  );
}

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <HeroAtmosphere />
      <h1 id="hero-title" className="hero-title"><span className="hero-title-copy">Every Number Traceable</span><TypingAnimation aria-hidden="true" className="hero-title-typing" typeSpeed={38} startOnView={false} blinkCursor={false}>Every Number Traceable</TypingAnimation></h1>
      <MotionText as="p" mode="wipe" delay={.28}>Give an AI agent a finance task and its source files. Fskill guides it to trace findings, verify evidence, and prepare proposed corrections for your review.</MotionText>
      <div className="hero-actions"><InstallLink className="button button-light" href="#install">Install</InstallLink><a className="button hero-demo-link" href="#demos">Try Fskill</a></div>
    </section>
  );
}

function WhatsNew() {
  const reduced = useReducedMotion();
  return (
    <section className="whats-new" aria-label="What's new in Fskill">
      <div className="release-marker"><span>WHAT’S NEW</span><span className="release-version">v1.1.1</span></div>
      <motion.div className="release-copy" whileInView={reduced ? undefined : { x: [-7, 0] }} viewport={{ once: true }} transition={{ duration: .4 }}><h2><a className="release-title" href="https://github.com/redsandr/fskill/releases/tag/v1.1.1" target="_blank" rel="noreferrer"><MotionText mode="words">Askboss keeps your close plan on track.</MotionText></a></h2><MotionText as="p" mode="glide" delay={.12}>Edit the task list and approve it before work begins. Your changes and approval are recorded.</MotionText></motion.div>
    </section>
  );
}

const traceStages = [
  { title: "The ledger is missing a receipt.", detail: "The cash log shows a Rp250,000 payment for water jugs and gas. There’s no matching ledger entry.", status: "No matching entry", record: "Cash Log · Row 18" },
  { title: "Here’s the source row.", detail: "Row 18 records receipt KK-017 for Rp250,000. Use that line to verify the amount before reviewing the correction.", status: "Receipt found", record: "Cash Log · Row 18" },
  { title: "Review the proposed correction.", detail: "The proposed correction uses the Rp250,000 amount from the receipt. The ledger stays unchanged until you approve a correction.", status: "Awaiting approval", record: "Correction preview" },
] as const;

function SourceDemo({ active }: Readonly<{ active: number }>) {
  const stage = traceStages[active] ?? traceStages[0];
  return (
    <div className="trace-workspace">
      <div className="trace-finding">
        <h3>{stage.title}</h3>
        <p>{stage.detail}</p>
      </div>
      <div className="trace-record">
        <h4>{stage.record}</h4>
        <dl>
          <div><dt>Receipt</dt><dd>KK-017</dd></div>
          <div><dt>Description</dt><dd>Water jugs &amp; gas</dd></div>
          <div><dt>Amount</dt><dd>Rp250,000</dd></div>
        </dl>
        <p className="trace-status">{stage.status}</p>
      </div>
    </div>
  );
}

function AskbossDemo({ active }: Readonly<{ active: number }>) {
  if (active === 0) return <div className="task-demo"><div className="mini-ledger-head"><span>November close · draft tasks</span><span>NOT APPROVED</span></div>{["Reconcile bank activity", "Review open invoices", "Check branch balances"].map((task) => <div className="task-row" key={task}><span className="empty-check" />{task}<small>Proposed</small></div>)}</div>;
  if (active === 1) return <div className="task-demo"><div className="mini-ledger-head"><span>Your edited list</span><span>3 ACTIVE TASKS</span></div><div className="task-row"><span className="checked-box">✓</span>Reconcile bank activity<small>Kept</small></div><div className="task-row"><span className="checked-box">✓</span>Review open invoices<small>Kept</small></div><div className="task-row task-dropped"><span className="minus-box">−</span>Check branch balances<small>Dropped</small></div><div className="task-row"><span className="plus-box">+</span>Review petty cash receipts<small>Added</small></div></div>;
  return <div className="task-demo"><div className="mini-ledger-head"><span>November close · approved list</span><span className="green-label">APPROVED</span></div>{["Reconcile bank activity", "Review open invoices", "Review petty cash receipts"].map((task) => <div className="task-row" key={task}><span className="checked-box">✓</span>{task}<small>Ready</small></div>)}<div className="source-confirm"><span>✓</span> Only approved tasks proceed.</div></div>;
}

function MigrationDemo({ active }: Readonly<{ active: number }>) {
  if (active === 0) return <div className="compare-demo"><div className="mini-ledger-head"><span>Branch totals · February</span></div><div className="compare-head"><span>Branch</span><span>Old file</span><span>New file</span></div>{[["North", "Compared", "Matches"], ["South", "Compared", "Difference"], ["East", "Compared", "Matches"]].map(([branch, oldValue, newValue]) => <div className="compare-row" key={branch}><span>{branch}</span><span>{oldValue}</span><span className={newValue === "Difference" ? "difference-value" : ""}>{newValue}</span></div>)}</div>;
  if (active === 1) return <div className="source-inspector"><span className="micro-label">DIFFERENCE FOUND · SOUTH BRANCH</span><strong>February sales</strong><div className="migration-difference"><span>Difference in new workbook</span><b>Rp4,330,500</b></div><div className="difference-callout">A sale dated 14 February is missing from the new file.</div></div>;
  return <div className="task-demo"><div className="mini-ledger-head"><span>Migration finish line</span><span>REVIEW</span></div><div className="finish-line"><strong>6</strong><span>branch and period totals to compare</span></div><div className="finish-line"><strong>5 / 6</strong><span>match the old workbook so far</span></div><div className="source-confirm"><span>!</span> One difference remains for review.</div></div>;
}

function DuplicateDemo({ active }: Readonly<{ active: number }>) {
  if (active === 0) return <div className="duplicate-demo"><div className="mini-ledger-head"><span>Sales ledger · May 14</span><span>2 MATCHES</span></div><div className="duplicate-row"><b>JU-0302</b><span>Branch sale</span><strong>Rp5,760,000</strong><small>Ledger row 42</small></div><div className="duplicate-row duplicate-mark"><b>JU-0303</b><span>Branch sale</span><strong>Rp5,760,000</strong><small>Ledger row 57</small></div><div className="duplicate-callout">Same date, description, and amount.</div></div>;
  if (active === 1) return <div className="mini-journal"><div className="mini-ledger-head"><span>Proposed reversal</span><span>PREVIEW ONLY</span></div><p>Reversal proposed for the second matching journal.</p><div className="migration-difference"><span>Original journal</span><b>JU-0302</b></div><div className="migration-difference"><span>Matching entry</span><b>JU-0303</b></div><div className="preview-amount"><strong>Rp5,760,000</strong><span>Amount from the matched entries</span></div><div className="wait-review">No changes applied</div></div>;
  return <div className="task-demo approval-demo"><span className="approval-large">▣</span><span className="micro-label">PROPOSED REVERSAL</span><h3>Waiting for finance review</h3><p>Review both source journals and the proposed effect before approving.</p><div className="approval-tag">NOT APPLIED</div></div>;
}

function DemoSurface({ kind, active }: Readonly<{ kind: StoryKind; active: number }>) {
  let content: ReactNode;
  switch (kind) {
    case "trace": content = <SourceDemo active={active} />; break;
    case "askboss": content = <AskbossDemo active={active} />; break;
    case "migration": content = <MigrationDemo active={active} />; break;
    case "duplicate": content = <DuplicateDemo active={active} />; break;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
  return <div className="demo-surface">{content}</div>;
}

function useDemoPlayback(count: number, interval: number) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: .3 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const sync = () => setTabVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!visible || reduced || paused || !tabVisible) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), interval);
    return () => window.clearTimeout(timer);
  }, [active, count, interval, paused, reduced, tabVisible, visible]);

  function select(index: number) {
    setPaused(true);
    setActive(index);
  }
  return { ref, active, reduced, visible, paused, select, toggle: () => setPaused((value) => !value) };
}

function DemoPlaybackButton({ paused, toggle }: Readonly<{ paused: boolean; toggle: () => void }>) {
  return <button type="button" className="demo-playback" onClick={toggle}>{paused ? "Play" : "Pause"}</button>;
}

function StorySection({ story }: Readonly<{ story: Story }>) {
  const { ref, active, reduced, paused, select, toggle } = useDemoPlayback(story.steps.length, 5600);
  return (
    <section className="story-section trace-story immersive-story" aria-labelledby={`story-title-${story.kind}`}>
      <div className="story-copy">
        <MotionText as="h2" mode={story.kind === "trace" || story.kind === "migration" ? "words" : "wipe"} id={`story-title-${story.kind}`}>{story.title}</MotionText>
        <MotionText as="p" className="story-description" mode={story.kind === "askboss" ? "glide" : "wipe"} delay={.15}>{story.description}</MotionText>
        <div className="story-steps" role="group" aria-label={`${story.title} steps`}>
          {story.steps.map((step, stepIndex) => (
            <button
              type="button"

              aria-pressed={active === stepIndex}
              aria-controls={`story-panel-${story.kind}`}
              key={step}
              className={active === stepIndex ? "story-step is-active" : "story-step"}
              onClick={() => select(stepIndex)}
            >
              <span>{step}</span>
            </button>
          ))}
        </div>
        <Link className="text-link" href={`/features/${story.slug}`}>{story.linkLabel}</Link>
      </div>
      <div ref={ref} className={"story-demo story-demo-" + story.kind} id={`story-panel-${story.kind}`} role="region" aria-label={`${story.title} preview`}>
        <div className="demo-window-heading"><strong>{demoTitles[story.kind]}</strong>{!reduced && <DemoPlaybackButton paused={paused} toggle={toggle} />}</div>
        <AnimatePresence initial={false} mode="wait"><motion.div key={active} className="demo-motion-stage" data-stage={active} initial={reduced ? false : { opacity: .25, y: story.kind === "askboss" ? 12 : 4, x: story.kind === "migration" ? 10 : 0 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .29, ease: [0.16, 1, 0.3, 1] }}>{story.kind === "trace" ? <DemoSurface kind={story.kind} active={active} /> : <div className="trace-workspace"><div className="trace-finding"><h3>{story.steps[active]}</h3><p>{storyInsights[story.kind][active]}</p></div><DemoSurface kind={story.kind} active={active} /></div>}</motion.div></AnimatePresence>
      </div>
    </section>
  );
}

const storyInsights = {
  askboss: ["Start with a draft of the checks for November close.", "Change the draft to match the work your team needs.", "Fskill proceeds with the tasks you approve."],
  migration: ["Compare the old and new workbooks by branch.", "Find the sale behind the South Branch difference.", "Check whether the proposed correction brings the totals into line."],
  duplicate: ["Compare the two journal entries before proposing a reversal.", "Review the reversal for the duplicate sale.", "The reversal stays pending until you approve it."],
} as const;

const demoTitles: Readonly<Record<StoryKind, string>> = {
  trace: "Petty-cash review",
  askboss: "November close",
  migration: "Workbook comparison",
  duplicate: "Duplicate sale review",
};

const mapNodes: readonly Readonly<{
  slug: string;
  label: string;
  title: string;
  detail: string;
}>[] = [
  { slug: "source-records", label: "SOURCE", title: "Cash Log · row 18", detail: "Receipt KK-017 · Rp250,000" },
  { slug: "missing-transaction", label: "DIFFERENCE", title: "No ledger match", detail: "Receipt found; entry is missing" },
  { slug: "verification", label: "CHECK", title: "Figures compared", detail: "The source supports the finding" },
  { slug: "correction-review", label: "PREVIEW", title: "Proposed journal", detail: "Preview only · not applied" },
  { slug: "approval", label: "YOUR REVIEW", title: "Approval required", detail: "The books stay unchanged" },
];

const storyChoices: Readonly<Record<StoryKind, string>> = {
  trace: "Missing receipt",
  askboss: "Month-end close",
  migration: "Workbook migration",
  duplicate: "Duplicate sale",
};

function WorkflowExplorer() {
  const reduced = useReducedMotion();
  const [chosen, setChosen] = useState<StoryKind>("trace");
  const [anchor, setAnchor] = useState<string | null>(null);
  const story = stories.find((item) => item.kind === chosen) ?? stories[0];

  useEffect(() => {
    function selectFromHash() {
      const hash = window.location.hash.slice(1);
      const match = stories.find(({ kind }) => hash === "story-panel-" + kind || hash === "story-title-" + kind);
      if (!match) return;
      setChosen(match.kind);
      setAnchor(hash);
    }
    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  useEffect(() => {
    if (anchor === null) return;
    document.getElementById(anchor)?.scrollIntoView({ block: "start", behavior: "instant" });
    setAnchor(null);
  }, [anchor, chosen]);

  return (
    <section className="workflow-explorer" id="stories" aria-labelledby="workflow-explorer-title">
      <div className="workflow-explorer-intro">
        <MotionText as="h2" mode="words" id="workflow-explorer-title">What you can check</MotionText>
        <MotionText as="p" mode="glide">Choose a finance task to see what Fskill checks and what comes back for review.</MotionText>
      </div>
      <div className="workflow-explorer-switch" role="group" aria-label="Finance tasks">
        {stories.map((item) => (
          <button type="button" key={item.kind} aria-pressed={chosen === item.kind} aria-controls="selected-workflow" onClick={() => setChosen(item.kind)}>
            {chosen === item.kind && <motion.span className="workflow-sel" aria-hidden="true" layoutId={reduced ? undefined : "finance-demo-selected"} transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            <span>{storyChoices[item.kind]}</span>
          </button>
        ))}
      </div>
      <div id="selected-workflow">
        <motion.div key={story.kind} initial={reduced ? false : { opacity: .45, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .24 }}>
          <StorySection story={story} />
        </motion.div>
      </div>
    </section>
  );
}

function FinanceCaseMap() {
  const { ref, active, reduced, visible: entered, paused, select, toggle } = useDemoPlayback(mapNodes.length, 5000);
  const selected = mapNodes[active];

  return (
    <section className={`case-map-section${entered ? " has-entered" : ""}`} id="workflow" aria-labelledby="case-map-title">
      <motion.div className="case-map-intro" initial={false} animate={entered && !reduced ? { y: [8, 0] } : { y: 0 }} transition={{ duration: .45 }}>
        <MotionText as="h2" id="case-map-title" mode="words">Step away from the rows.</MotionText>
        <MotionText as="p" mode="wipe" delay={.14}>Take a breather. Fskill prepares the review; nothing changes until you approve it.</MotionText>
      </motion.div>
      <div ref={ref} className="review-map">
        <div className="review-map-tabs" role="group" aria-label="Review stages">
          {mapNodes.map((node, index) => <button key={node.slug} type="button" aria-pressed={selected.slug === node.slug} onClick={() => select(index)}>{selected.slug === node.slug && <motion.span className="stage-slider" aria-hidden="true" layoutId={reduced ? undefined : "review-map-indicator"} transition={{ type: "spring", stiffness: 430, damping: 38 }} />}<span>{node.label.toLowerCase()}</span></button>)}{!reduced && <DemoPlaybackButton paused={paused} toggle={toggle} />}
        </div>
        <AnimatePresence initial={false} mode="wait">
          <motion.article key={selected.slug} className="review-map-detail" initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}>
            <h3>{selected.title}</h3><p>{selected.detail}</p><Link href={"/features/" + selected.slug}>See the review</Link>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}

function InstallSection() {
  const reduced = useReducedMotion();
  const [agent, setAgent] = useState<InstallAgent>("claude-code");
  const [moreAgents, setMoreAgents] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "unavailable">("idle");
  const commands = `git clone https://github.com/redsandr/fskill.git\ncd fskill\npython tools/install.py ${agent}`;
  const selectedOption = installOptions.find((option) => option.id === agent) ?? installOptions[0];

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("unavailable");
    }
  }

  return (
    <section className="install-section" id="install" aria-labelledby="install-title">
      <div className="install-copy"><MotionText as="h2" id="install-title" mode="words">Choose your agent.</MotionText><MotionText as="p" mode="glide" delay={.14}>Select your agent to get the install commands.</MotionText></div>
      <div className="install-picker">
        <div id="agent-options" className="agent-options" role="group" aria-label="Choose an AI agent">
          {installOptions.filter((option) => option.featured || moreAgents || option.id === agent).map((option) => <button type="button" key={option.id} aria-pressed={agent === option.id} aria-controls="install-instructions" className={agent === option.id ? "agent-option is-active" : "agent-option"} onClick={() => { setAgent(option.id); setCopyStatus("idle"); }}>{agent === option.id && <motion.span aria-hidden="true" className="agent-highlight" layoutId={reduced ? undefined : "selected-install-agent"} initial={false} transition={{ type: "spring", stiffness: 360, damping: 34 }} />}<span className="agent-label">{option.label}</span></button>)}
        </div>
        <button className="more-agents" type="button" aria-expanded={moreAgents} aria-controls="agent-options" onClick={() => setMoreAgents((open) => !open)}>{moreAgents ? "Show fewer agents" : "More agents"}</button>
        <motion.div key={agent} initial={reduced ? false : { opacity: .6, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .2 }} className="install-instructions" id="install-instructions" role="region" aria-label={`${selectedOption.label} installation instructions`}>
          <div className="install-instructions-head"><strong>{selectedOption.label}</strong><span>{selectedOption.description}</span></div>
          {agent === "chatgpt" ? <p className="install-note">The installer creates a ZIP file. Upload it from ChatGPT’s Skills settings.</p> : null}
          <pre><code>{commands}</code></pre><p className="install-note install-requirements">Python 3.10 or newer. For Excel files, install openpyxl.</p>
          <button className="copy-command" type="button" onClick={copyCommands}>{copyStatus === "copied" ? "Copied" : copyStatus === "unavailable" ? "Copy unavailable in this browser" : "Copy install commands"}</button>
        </motion.div>
      </div>
      <a className="install-release-link" href="https://github.com/redsandr/fskill/blob/main/docs/installation.md" target="_blank" rel="noreferrer">Read the installation guide</a>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="#top" aria-label="Fskill home">fskill</Link>
      <div className="footer-links"><a href="#demos">Finance workflows</a><a href="#install">Install</a><a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a></div>
      <span className="footer-note">A finance workflow skill for AI agents.</span>
    </footer>
  );
}

export default function Home() {
  return (
    <main>
      <FloatingNavigation />
      <Hero />
      <FinanceConversation />
      <WhatsNew />
      <WorkflowExplorer />
      <FinanceCaseMap />
      <InstallSection />
      <SiteFooter />
    </main>
  );
}
