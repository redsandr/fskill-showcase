"use client";

import Link from "./link";
import { AnimatePresence, useInView } from "motion/react";
import * as motion from "motion/react-m";
import { useReducedMotion } from "./use-reduced-motion";
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, SealCheck, WarningCircle } from "@phosphor-icons/react";
import { FullReview } from "./full-review";
import { AlternativesSection, ManualVsFskill, ReliabilitySection, WhyNotJustChat } from "./trust-sections";
import { BrandLink, HeroAtmosphere, MotionText } from "./motion-presentation";
import { SiteHeader } from "./site-header";
import { InstallLink } from "./install-link";
import { FinanceCaseMap } from "./review-map";
import { EasyDemo, HowToUse, Situations } from "./easy";
import { HeroObject } from "./hero-object";
import { TypingAnimation } from "../components/ui/typing-animation";
import { useEffect, useRef, useState } from "react";
import { bakedRelease, bakedReleases, fetchRecentReleases, type LatestRelease } from "./latest-release";
import installAgents from "./install-agents.json";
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
    title: "Find a missing transaction",
    description: "See the row behind the gap, then check the fix.",
    steps: ["Find the gap", "Open the row", "Check the fix"],
    linkLabel: "See the receipt example",
  },
  {
    kind: "askboss",
    slug: "month-end-close",
    title: "Agree on the month-end plan first",
    description: "Fskill drafts a task list from your files. You edit and approve it. Only approved tasks go ahead.",
    steps: ["Draft the list", "Edit the tasks", "Approve"],
    linkLabel: "See the month-end example",
  },
  {
    kind: "migration",
    slug: "workbook-migration",
    title: "Is the new workbook ready?",
    description: "Compare totals with the old workbook and find the row behind each difference.",
    steps: ["Compare totals", "Find the difference", "Check what's left"],
    linkLabel: "See the workbook example",
  },
  {
    kind: "duplicate",
    slug: "duplicate-sale",
    title: "Check a duplicate before removing it",
    description: "Find the matching entries, preview the reversal, and approve before anything changes.",
    steps: ["Match the entries", "Preview the reversal", "Approve"],
    linkLabel: "See the duplicate example",
  },
];

// Read from fskill's installer at build time (scripts/fetch-agents.mjs), so new agents appear on their own.
const featuredAgents = ["claude-code", "codex", "antigravity"];
const installOptions = installAgents.map((item) => ({
  id: item.id,
  label: item.label,
  description: `Install the skill for ${item.label}.`,
  featured: featuredAgents.includes(item.id),
})).sort((a, b) => Number(b.featured) - Number(a.featured) || featuredAgents.indexOf(a.id) - featuredAgents.indexOf(b.id));
type InstallAgent = string;

function FloatingNavigation() {
  const linksRef = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<Readonly<{ x: number; width: number }> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();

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
            ["Demo", "#demos"],
            ["How to use it", "#how"],
            ["Full review", "#review"],
            ["Why Fskill", "#difference"],
            ["Reliability", "#reliability"],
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
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-menu"
              className="mobile-menu"
              id="mobile-navigation"
              initial={reducedMotion ? false : { opacity: 0, y: -10, scale: .96, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: .98, filter: "blur(6px)" }}
              transition={{ duration: reducedMotion ? 0 : .32, ease: [0.16, 1, 0.3, 1] }}
            >
              {[
                ["Try the demo", "#demos"],
                ["How to use it", "#how"],
                ["Watch a full review", "#review"],
                ["Why not just a chat", "#difference"],
                ["Other tools", "#alternatives"],
                ["Can you trust it", "#reliability"],
                ["Finance workflows", "#stories"],
                ["Review process", "#workflow"],
                ["Installation", "#install"],
              ].map(([label, href], index) => (
                <motion.a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  initial={reducedMotion ? false : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reducedMotion ? 0 : .35, delay: reducedMotion ? 0 : .05 + index * .05, ease: [0.16, 1, 0.3, 1] }}
                >
                  {label}
                  <ArrowRight size={16} aria-hidden="true" />
                </motion.a>
              ))}
              <a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={16} aria-hidden="true" /></a>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </SiteHeader>
  );
}

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <HeroAtmosphere />
      <HeroObject />
      <h1 id="hero-title" className="hero-title"><span className="hero-title-copy">Every Number Traceable</span><TypingAnimation aria-hidden="true" className="hero-title-typing" typeSpeed={38} startOnView={false} blinkCursor={false}>Every Number Traceable</TypingAnimation></h1>
      <svg className="hero-trace" viewBox="0 0 600 28" aria-hidden="true" focusable="false"><path className="hero-trace-line" d="M6 18 C 110 6, 210 26, 320 15 S 520 6, 590 14" /><circle className="hero-trace-dot" cx="590" cy="14" r="5" /></svg>
      <MotionText as="p" mode="wipe" delay={.28}>The bank says one number. Your books say another. Give both files to your AI agent, ask why, and fskill shows the exact rows behind the difference.</MotionText>
      <div className="hero-actions"><InstallLink className="button button-light" href="#demos">Try the demo</InstallLink><a className="button hero-demo-link" href="#install">Install, it&apos;s free</a></div>
    </section>
  );
}

function WhatsNew() {
  const reduced = useReducedMotion();
  const [releases, setReleases] = useState<LatestRelease[]>([...bakedReleases]);
  useEffect(() => {
    const controller = new AbortController();
    fetchRecentReleases(controller.signal).then((latest) => {
      if (latest) setReleases(latest);
    });
    return () => controller.abort();
  }, []);
  const newest = releases[0] ?? bakedRelease;
  const detail = newest.highlights.length ? newest.highlights.join(". ") + "." : "Read what changed in this release.";
  return (
    <section className="whats-new" aria-label="What's new in Fskill">
      <div className="release-marker"><span>WHAT’S NEW</span></div>
      <motion.div key={newest.version} className="release-copy" whileInView={reduced ? undefined : { x: [-7, 0] }} viewport={{ once: true }} transition={{ duration: .4 }}>
        <ol className="release-list">
          {releases.map((release) => (
            <li key={release.version}>
              <a className="release-row" href={release.url} target="_blank" rel="noreferrer">
                <span className="release-version">{release.version}</span>
                <span className="release-headline">{release.headline}</span>
              </a>
            </li>
          ))}
        </ol>
        <MotionText as="p" mode="glide" delay={.12}>{detail}</MotionText>
      </motion.div>
    </section>
  );
}

const traceStages = [
  { title: "The ledger is missing a receipt.", detail: "The cash log has a Rp250,000 payment for water and gas. The ledger doesn't.", status: "Not in the ledger", record: "Cash Log · Row 18" },
  { title: "Here's the row.", detail: "Row 18 shows receipt KK-017 for Rp250,000.", status: "Receipt found", record: "Cash Log · Row 18" },
  { title: "Check the fix.", detail: "The fix uses the Rp250,000 from the receipt. Nothing changes until you approve.", status: "Waiting for approval", record: "Fix preview" },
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
  if (active === 0) return <div className="task-demo"><div className="mini-ledger-head"><span>November close · draft tasks</span><span>NOT APPROVED</span></div>{["Match bank and ledger", "Check open invoices", "Check branch balances"].map((task) => <div className="task-row" key={task}><span className="empty-check" />{task}<small>Proposed</small></div>)}</div>;
  if (active === 1) return <div className="task-demo"><div className="mini-ledger-head"><span>Your edited list</span><span>3 ACTIVE TASKS</span></div><div className="task-row"><span className="checked-box"><Check size={12} weight="bold" aria-hidden="true" /></span>Match bank and ledger<small>Kept</small></div><div className="task-row"><span className="checked-box"><Check size={12} weight="bold" aria-hidden="true" /></span>Check open invoices<small>Kept</small></div><div className="task-row task-dropped"><span className="minus-box"><Minus size={12} weight="bold" aria-hidden="true" /></span>Check branch balances<small>Dropped</small></div><div className="task-row"><span className="plus-box"><Plus size={12} weight="bold" aria-hidden="true" /></span>Check petty cash receipts<small>Added</small></div></div>;
  return <div className="task-demo"><div className="mini-ledger-head"><span>November close · approved list</span><span className="green-label">APPROVED</span></div>{["Match bank and ledger", "Check open invoices", "Check petty cash receipts"].map((task) => <div className="task-row" key={task}><span className="checked-box"><Check size={12} weight="bold" aria-hidden="true" /></span>{task}<small>Ready</small></div>)}<div className="source-confirm"><span><Check size={12} weight="bold" aria-hidden="true" /></span> Only approved tasks go ahead.</div></div>;
}

function MigrationDemo({ active }: Readonly<{ active: number }>) {
  if (active === 0) return <div className="compare-demo"><div className="mini-ledger-head"><span>Branch totals · February</span></div><div className="compare-head"><span>Branch</span><span>Old file</span><span>New file</span></div>{[["North", "Compared", "Matches"], ["South", "Compared", "Difference"], ["East", "Compared", "Matches"]].map(([branch, oldValue, newValue]) => <div className="compare-row" key={branch}><span>{branch}</span><span>{oldValue}</span><span className={newValue === "Difference" ? "difference-value" : ""}>{newValue}</span></div>)}</div>;
  if (active === 1) return <div className="source-inspector"><span className="micro-label">DIFFERENCE FOUND · SOUTH BRANCH</span><strong>February sales</strong><div className="migration-difference"><span>Difference in new workbook</span><b>Rp4,330,500</b></div><div className="difference-callout">A sale dated 14 February is missing from the new file.</div></div>;
  return <div className="task-demo"><div className="mini-ledger-head"><span>Ready to switch?</span><span>NOT YET</span></div><div className="finish-line"><strong>6</strong><span>totals to compare</span></div><div className="finish-line"><strong>5 / 6</strong><span>match the old workbook</span></div><div className="source-confirm"><span><WarningCircle size={14} weight="bold" aria-hidden="true" /></span> One difference left to check.</div></div>;
}

function DuplicateDemo({ active }: Readonly<{ active: number }>) {
  if (active === 0) return <div className="duplicate-demo"><div className="mini-ledger-head"><span>Sales ledger · May 14</span><span>2 MATCHES</span></div><div className="duplicate-row"><b>JU-0302</b><span>Branch sale</span><strong>Rp5,760,000</strong><small>Ledger row 42</small></div><div className="duplicate-row duplicate-mark"><b>JU-0303</b><span>Branch sale</span><strong>Rp5,760,000</strong><small>Ledger row 57</small></div><div className="duplicate-callout">Same date, description, and amount.</div></div>;
  if (active === 1) return <div className="mini-journal"><div className="mini-ledger-head"><span>Reversal preview</span><span>PREVIEW ONLY</span></div><p>Reverse the second entry.</p><div className="migration-difference"><span>Keep</span><b>JU-0302</b></div><div className="migration-difference"><span>Reverse</span><b>JU-0303</b></div><div className="preview-amount"><strong>Rp5,760,000</strong><span>Same amount in both</span></div><div className="wait-review">No changes applied</div></div>;
  return <div className="task-demo approval-demo"><span className="approval-large"><SealCheck size={30} weight="duotone" aria-hidden="true" /></span><span className="micro-label">REVERSAL</span><h3>Waiting for your approval</h3><p>Check both entries before you approve.</p><div className="approval-tag">NOT APPLIED</div></div>;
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
  // null = the visitor has not chosen; autoplay then follows the motion preference.
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const sync = () => setTabVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!visible || !playing || !tabVisible) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), interval);
    return () => window.clearTimeout(timer);
  }, [active, count, interval, playing, tabVisible, visible]);

  function select(index: number) {
    setChoice(false);
    setActive(index);
  }
  return { ref, active, reduced, visible, paused: !playing, select, toggle: () => setChoice(!playing) };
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
        <Link className="text-link" href={`/features/${story.slug}/`}>{story.linkLabel}</Link>
      </div>
      <div ref={ref} className={"story-demo story-demo-" + story.kind} id={`story-panel-${story.kind}`} role="region" aria-label={`${story.title} preview`}>
        <div className="demo-window-heading"><strong>{demoTitles[story.kind]}</strong><DemoPlaybackButton paused={paused} toggle={toggle} /></div>
        <AnimatePresence initial={false} mode="wait"><motion.div key={active} className="demo-motion-stage" data-stage={active} initial={reduced ? false : { opacity: .25, y: story.kind === "askboss" ? 12 : 4, x: story.kind === "migration" ? 10 : 0 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .29, ease: [0.16, 1, 0.3, 1] }}>{story.kind === "trace" ? <DemoSurface kind={story.kind} active={active} /> : <div className="trace-workspace"><div className="trace-finding"><h3>{story.steps[active]}</h3><p>{storyInsights[story.kind][active]}</p></div><DemoSurface kind={story.kind} active={active} /></div>}</motion.div></AnimatePresence>
      </div>
    </section>
  );
}

const storyInsights = {
  askboss: ["Fskill drafts the November tasks.", "Change them to fit your team.", "Only the tasks you approve go ahead."],
  migration: ["Compare old and new workbooks by branch.", "Find the sale behind the South difference.", "Check the fix brings the totals in line."],
  duplicate: ["Compare the two entries.", "Preview the reversal.", "Nothing changes until you approve."],
} as const;

const demoTitles: Readonly<Record<StoryKind, string>> = {
  trace: "Petty-cash review",
  askboss: "November close",
  migration: "Workbook comparison",
  duplicate: "Duplicate sale review",
};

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
        <MotionText as="p" mode="glide">Pick a task to see how it works.</MotionText>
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

const askMessage = "Install the fskill finance skill for yourself from https://github.com/redsandr/fskill. If Node.js is available, run: npx skills add redsandr/fskill -g -a followed by your own agent id, such as claude-code or codex. Otherwise clone the repository and run: python tools/install.py with this agent's name. Then make sure Python 3.10 or newer and openpyxl are installed, install openpyxl if it is missing, and tell me in one sentence when fskill is ready.";

const installMethods = [
  { id: "ask", label: "Ask your agent", description: "Easiest. Paste one message and your agent does the rest." },
  { id: "npx", label: "npx", description: "One command. Needs Node.js." },
  { id: "installer", label: "Installer", description: "Python installer. Easy to update later." },
  { id: "zip", label: "ZIP upload", description: "No terminal. For ChatGPT and the Claude apps." },
] as const;
type InstallMethod = (typeof installMethods)[number]["id"];

function InstallSection() {
  const reduced = useReducedMotion();
  const [method, setMethod] = useState<InstallMethod>("ask");
  const [agent, setAgent] = useState<InstallAgent>("claude-code");
  const [moreAgents, setMoreAgents] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "unavailable">("idle");
  const selectedOption = installOptions.find((option) => option.id === agent) ?? installOptions[0];
  const selectedMethod = installMethods.find((item) => item.id === method) ?? installMethods[0];
  const commands =
    method === "ask"
      ? askMessage
      : method === "npx"
      ? `npx skills add redsandr/fskill -a ${agent} -g`
      : `git clone https://github.com/redsandr/fskill.git\ncd fskill\npython tools/install.py ${agent}`;
  const requirements =
    method === "ask"
      ? "Your agent asks before running each command."
      : method === "npx"
      ? "Needs Node.js. Excel checks also need Python 3.10+ and openpyxl."
      : method === "installer"
        ? "Needs Python 3.10+. For Excel files, also openpyxl."
        : "Turn on code execution so the Excel checks can run.";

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
      <div className="install-copy">
        <MotionText as="h2" id="install-title" mode="words">Choose how to install.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>Free and open source (MIT licence). Not technical? Pick Ask your agent and paste one message. Using ChatGPT or the Claude apps? Pick ZIP upload.</MotionText>
      </div>
      <div className="install-picker">
        <div className="agent-options" role="group" aria-label="Install method">
          {installMethods.map((item) => (
            <button type="button" key={item.id} aria-pressed={method === item.id} aria-controls="install-instructions" className={method === item.id ? "agent-option is-active" : "agent-option"} onClick={() => { setMethod(item.id); setCopyStatus("idle"); }}>
              {method === item.id && <motion.span aria-hidden="true" className="agent-highlight" layoutId={reduced ? undefined : "selected-install-method"} initial={false} transition={{ type: "spring", stiffness: 360, damping: 34 }} />}
              <span className="agent-label">{item.label}</span>
            </button>
          ))}
        </div>
        {method !== "zip" && method !== "ask" && (
          <>
            <div id="agent-options" className="agent-options" role="group" aria-label="Choose an AI agent">
              {installOptions.filter((option) => option.featured || option.id === agent).map((option) => <button type="button" key={option.id} aria-pressed={agent === option.id} className={agent === option.id ? "agent-option is-active" : "agent-option"} onClick={() => { setAgent(option.id); setCopyStatus("idle"); }}>{agent === option.id && <motion.span aria-hidden="true" className="agent-highlight" layoutId={reduced ? undefined : "selected-install-agent"} initial={false} transition={{ type: "spring", stiffness: 360, damping: 34 }} />}<span className="agent-label">{option.label}</span></button>)}
            </div>
            {moreAgents && (
              <label className="agent-select-label">
                <span>All {installOptions.length} agents</span>
                <select className="agent-select" value={agent} onChange={(event) => { setAgent(event.target.value); setCopyStatus("idle"); }}>
                  {installOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              </label>
            )}
            <button className="more-agents" type="button" aria-expanded={moreAgents} onClick={() => setMoreAgents((open) => !open)}>{moreAgents ? "Hide the agent list" : "More agents"}</button>
          </>
        )}
        <motion.div key={method + agent} initial={reduced ? false : { opacity: .6, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .2 }} className="install-instructions" id="install-instructions" role="region" aria-label={`${selectedMethod.label} installation instructions`}>
          {method === "ask" ? (
            <>
              <div className="install-instructions-head"><strong>Ask your agent</strong><span>{selectedMethod.description}</span></div>
              <ol className="zip-steps">
                <li>Copy the message and paste it into your agent.</li>
                <li>Approve the commands it asks to run. It tells you when it's ready.</li>
                <li>Restart the agent. Give it a copy of a ledger and a bank statement, then ask: <code>Use fskill to reconcile these. Where do they differ?</code></li>
              </ol>
              <pre className="ask-message"><code>{askMessage}</code></pre>
              <button className="copy-command" type="button" onClick={copyCommands}>{copyStatus === "copied" ? "Copied" : copyStatus === "unavailable" ? "Copy unavailable in this browser" : "Copy the message"}</button>
            </>
          ) : method === "zip" ? (
            <>
              <div className="install-instructions-head"><strong>ZIP upload</strong><span>{selectedMethod.description}</span></div>
              <ol className="zip-steps">
                <li>Download the latest <code>fskill-&lt;version&gt;.zip</code> from the release page.</li>
                <li>In ChatGPT, open Skills, choose Create, then Upload from your computer.</li>
                <li>In the Claude apps, open Settings, Capabilities, Skills, and upload the ZIP.</li>
              </ol>
              <a className="copy-command zip-release" href="https://github.com/redsandr/fskill/releases/latest" target="_blank" rel="noreferrer">Open the latest release</a>
            </>
          ) : (
            <>
              <div className="install-instructions-head"><strong>{selectedOption.label}</strong><span>{selectedOption.description}</span></div>
              <pre><code>{commands}</code></pre>
              <button className="copy-command" type="button" onClick={copyCommands}>{copyStatus === "copied" ? "Copied" : copyStatus === "unavailable" ? "Copy unavailable in this browser" : "Copy install commands"}</button>
            </>
          )}
          <p className="install-note install-requirements">{requirements}</p>
        </motion.div>
      </div>
      <a className="install-release-link" href="https://github.com/redsandr/fskill/blob/main/docs/installation.md" target="_blank" rel="noreferrer">Read the installation guide</a>
    </section>
  );
}

const teamRoles = [
  { role: "Accountant", line: "Find the entry behind a difference and prepare a fix. Nothing is posted until you approve." },
  { role: "Tax reviewer", line: "See which transactions may involve tax. Fskill flags the question; your tax consultant decides." },
  { role: "Finance", line: "Approve fixes, set close deadlines, and decide when to switch to a new workbook." },
  { role: "Auditor", line: "Check that every figure has a source, files stayed unchanged, and each decision has an approver." },
  { role: "Analyst", line: "Compare months and branches, and explain each difference with the rows behind it." },
] as const;

const outputItems = [
  { title: "A clear answer", line: "The result first, with the rows behind it." },
  { title: "A preview first", line: "Fskill asks before changing anything. By default it works on a copy." },
  { title: "One folder", line: "Everything goes in one folder next to your data, with a short note saying which file to open." },
  { title: "Proof to review", line: "A short report for every job, even a plain question: the files read, the checks run, and anything still open." },
] as const;

function OutputsSection() {
  const reduced = useReducedMotion();
  return (
    <section className="team-section" id="outputs" aria-labelledby="outputs-title">
      <div className="team-intro">
        <MotionText as="h2" id="outputs-title" mode="words">What you get back.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>Your original files stay untouched.</MotionText>
      </div>
      <ul className="team-roles">
        {outputItems.map((item, index) => (
          <motion.li key={item.title} className="team-role" initial={reduced ? false : { opacity: 0, y: 18 }} animate={reduced ? { opacity: 1, y: 0 } : undefined} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} transition={reduced ? { duration: 0 } : { duration: .5, delay: index * .06 }}>
            <h3><span className="accent-serif">{item.title}</span></h3>
            <p>{item.line}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function FinanceTeams() {
  const reduced = useReducedMotion();
  return (
    <section className="team-section" id="teams" aria-labelledby="team-title">
      <div className="team-intro">
        <MotionText as="h2" id="team-title" mode="words">Made for the people who check the numbers.</MotionText>
        <MotionText as="p" mode="glide" delay={.14}>The agent does the digging. You decide.</MotionText>
      </div>
      <ul className="team-roles">
        {teamRoles.map((item, index) => (
          <motion.li key={item.role} className="team-role" initial={reduced ? false : { opacity: 0, y: 18 }} animate={reduced ? { opacity: 1, y: 0 } : undefined} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} transition={reduced ? { duration: 0 } : { duration: .55, delay: index * .08, ease: [0.16, 1, 0.3, 1] }}>
            <h3><span className="accent-serif">{item.role}</span></h3>
            <p>{item.line}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="#top" aria-label="Fskill home">fskill</Link>
      <div className="footer-links"><a href="#demos">Demo</a><a href="#stories">Finance workflows</a><a href="#alternatives">Other tools</a><a href="#reliability">Reliability</a><a href="#teams">Teams</a><a href="#install">Install</a><a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a></div>
      <p className="footer-byline">by <a href="https://github.com/redsandr" target="_blank" rel="noreferrer">redsandr</a></p>
      <span className="footer-note">A free, open-source finance skill for AI agents, built from real finance work.</span>
      <div className="footer-mega" aria-hidden="true">fskill</div>
    </footer>
  );
}

export default function Home() {
  return (
    <main>
      <div className="grain" aria-hidden="true" />
      <FloatingNavigation />
      <Hero />
      <EasyDemo />
      <Situations />
      <HowToUse />
      <WhatsNew />
      <FullReview />
      <WorkflowExplorer />
      <FinanceCaseMap />
      <OutputsSection />
      <WhyNotJustChat />
      <ManualVsFskill />
      <AlternativesSection />
      <ReliabilitySection />
      <FinanceTeams />
      <InstallSection />
      <SiteFooter />
    </main>
  );
}
