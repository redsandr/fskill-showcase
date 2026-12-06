"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  ArrowCounterClockwise,
  ChatCircleText,
  CheckSquare,
  FileText,
  LockSimple,
  PaperPlaneRight,
  Play,
  SealCheck,
  Stop,
  Terminal,
} from "@phosphor-icons/react";
import { MotionText } from "./motion-presentation";
import { MobileDemo } from "./mobile-demo";
import { useIsMobile } from "./use-is-mobile";
import { applySteps, scenarios } from "./demo-scenarios";
import type { Scenario, SheetFile } from "./demo-scenarios";

type Phase = "draft" | "tracing" | "finding" | "planned" | "checking" | "preview" | "applying" | "applied";
type View = "conversation" | "sources" | "checks" | "approval";
type LogEntry = Readonly<{ id: number; at: string; text: string; tone?: "find" | "ok" }>;
type Selection = Readonly<{ file: number; row: number | null }>;

const views: readonly { id: View; label: string; icon: PhosphorIcon }[] = [
  { id: "conversation", label: "Conversation", icon: ChatCircleText },
  { id: "sources", label: "Source files", icon: FileText },
  { id: "checks", label: "Checks", icon: CheckSquare },
  { id: "approval", label: "Approval", icon: SealCheck },
];

const order: readonly Phase[] = ["draft", "tracing", "finding", "planned", "checking", "preview", "applying", "applied"];
const atLeast = (phase: Phase, step: Phase) => order.indexOf(phase) >= order.indexOf(step);
const column = (index: number) => String.fromCharCode(65 + index);

function FskillMark() {
  return (
    <svg className="fs-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--violet-bright)" />
      <path d="M12 24V11.5a4.5 4.5 0 0 1 4.5-4.5H21v4h-4.2a.8.8 0 0 0-.8.8V24z" fill="var(--ink)" />
      <rect x="11" y="15" width="10" height="3.6" rx="1" fill="var(--ink)" />
    </svg>
  );
}

export function FinanceConversation() {
  const mobile = useIsMobile();
  return (
    <section className="try-stage" id="demos" aria-labelledby="try-title">
      <div className="try-glow" aria-hidden="true" />
      <div className="try-caption">
        <MotionText as="h2" id="try-title" mode="words">Try Fskill in action</MotionText>
      </div>
      {mobile ? <MobileDemo /> : <DesktopDemo />}
    </section>
  );
}

function SheetGrid({ file, showMarks, selectedRow, onSelect }: Readonly<{
  file: SheetFile;
  showMarks: boolean;
  selectedRow: number | null;
  onSelect: (row: number) => void;
}>) {
  return (
    <div className="fs-sheet" role="table" aria-label={`${file.name}, sheet ${file.sheet}`}>
      <div className="fs-sheet-bar"><FileText size={15} aria-hidden="true" /><strong>{file.name}</strong><span>{file.sheet}</span></div>
      <div className="fs-sheet-row fs-sheet-head" role="row">
        <span role="columnheader" className="fs-sheet-num" />
        {file.columns.map((name, i) => <span key={name} role="columnheader"><em>{column(i)}</em>{name}</span>)}
      </div>
      {file.rows.map((row, r) => {
        const marked = showMarks && file.marked.includes(r);
        const selected = selectedRow === r;
        return (
          <button
            key={r}
            type="button"
            role="row"
            className={["fs-sheet-row", marked ? "is-marked" : "", selected ? "is-selected" : ""].join(" ")}
            aria-pressed={selected}
            onClick={() => onSelect(r)}
          >
            <span role="rowheader" className="fs-sheet-num">{file.firstRow + r}</span>
            {row.map((cell, c) => <span key={c} role="cell">{cell}</span>)}
          </button>
        );
      })}
      {showMarks && file.marked.length === 0 && <p className="fs-sheet-empty">{file.note}</p>}
    </div>
  );
}

function DesktopDemo() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const scenario: Scenario = scenarios[index];
  const [draft, setDraft] = useState<string>(scenarios[0].prompt);
  const [target, setTarget] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("draft");
  const [traced, setTraced] = useState(0);
  const [tasks, setTasks] = useState<string[]>([...scenarios[0].checks]);
  const [checked, setChecked] = useState(0);
  const [applied, setApplied] = useState(0);
  const [view, setView] = useState<View>("conversation");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [command, setCommand] = useState("");
  const [commandTarget, setCommandTarget] = useState<string | null>(null);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const startedAt = useRef(0);
  const logId = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const activeTasks = tasks.filter((task) => task.trim());
  const found = atLeast(phase, "finding");
  const ready = atLeast(phase, "preview");
  const applyPhrase = `APPLY ${scenario.code}`;
  const ActiveIcon = scenario.icon;

  function tilt(event: ReactPointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    event.currentTarget.style.setProperty("--my", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  }

  function untilt() {
    stageRef.current?.style.setProperty("--mx", "0");
    stageRef.current?.style.setProperty("--my", "0");
  }

  function note(text: string, tone?: LogEntry["tone"]) {
    const seconds = startedAt.current ? (Date.now() - startedAt.current) / 1000 : 0;
    logId.current += 1;
    const entry: LogEntry = { id: logId.current, at: `+${seconds.toFixed(1)}s`, text, tone };
    setLog((entries) => [...entries, entry]);
  }

  // Typing into the message box.
  useEffect(() => {
    if (target === null) return;
    if (reduced || draft === target) {
      setDraft(target);
      setTarget(null);
      return;
    }
    const timer = window.setTimeout(() => setDraft(target.slice(0, draft.length + 1)), 23);
    return () => window.clearTimeout(timer);
  }, [draft, target, reduced]);

  // Typing into the operator terminal.
  useEffect(() => {
    if (commandTarget === null) return;
    if (reduced || command === commandTarget) {
      setCommand(commandTarget);
      setCommandTarget(null);
      return;
    }
    const timer = window.setTimeout(() => setCommand(commandTarget.slice(0, command.length + 1)), 55);
    return () => window.clearTimeout(timer);
  }, [command, commandTarget, reduced]);

  // The agent works through its trace one command at a time.
  useEffect(() => {
    if (phase !== "tracing") return;
    const timer = window.setTimeout(() => {
      if (traced < scenario.trace.length) {
        const step = scenario.trace[traced];
        note(`fskill ${step.command} → ${step.result}`, traced === scenario.trace.length - 1 ? "find" : undefined);
        setTraced(traced + 1);
      } else {
        note(`Finding: ${scenario.balance.before} · ${scenario.balance.label}`, "find");
        setPhase("finding");
      }
    }, reduced ? 40 : traced === 0 ? 450 : 720);
    return () => window.clearTimeout(timer);
  }, [phase, traced, scenario, reduced]);

  // Each check ticks off in turn, then the preview is built.
  useEffect(() => {
    if (phase !== "checking") return;
    const timer = window.setTimeout(() => {
      if (checked < activeTasks.length) {
        note(`Check passed: ${activeTasks[checked]}`, "ok");
        setChecked(checked + 1);
      } else {
        note(`Preview written: ${scenario.preview.title} · approval code ${scenario.code}`);
        setPhase("preview");
      }
    }, reduced ? 40 : 620);
    return () => window.clearTimeout(timer);
  }, [phase, checked, activeTasks, scenario, reduced]);

  // The operator applies the preview step by step.
  useEffect(() => {
    if (phase !== "applying") return;
    const timer = window.setTimeout(() => {
      if (applied < applySteps.length) {
        note(`Operator: ${applySteps[applied]}`, "ok");
        setApplied(applied + 1);
      } else {
        setPhase("applied");
      }
    }, reduced ? 40 : 700);
    return () => window.clearTimeout(timer);
  }, [phase, applied, reduced]);

  // Autoplay drives the same buttons a visitor would press.
  useEffect(() => {
    if (!autoplay) return;
    let next: (() => void) | null = null;
    let wait = 900;
    if (phase === "draft" && target === null && draft.trim()) { next = send; wait = 700; }
    else if (phase === "finding") { next = () => { setSelection({ file: scenario.findingFile, row: scenario.files[scenario.findingFile].marked[0] ?? null }); setView("sources"); setPhase("planned"); }; wait = 1400; }
    else if (phase === "planned" && view === "sources") { next = () => setView("checks"); wait = 1700; }
    else if (phase === "planned" && view === "checks") { next = runChecks; wait = 1100; }
    else if (phase === "preview" && view !== "approval") { next = () => setView("approval"); wait = 1300; }
    else if (phase === "preview" && !command && commandTarget === null) { next = () => setCommandTarget(applyPhrase); wait = 900; }
    else if (phase === "preview" && command === applyPhrase && commandTarget === null) { next = submitApply; wait = 600; }
    else if (phase === "applied") { next = () => setAutoplay(false); wait = 400; }
    if (!next) return;
    const run = next;
    const timer = window.setTimeout(run, reduced ? 60 : wait);
    return () => window.clearTimeout(timer);
  });

  useEffect(() => {
    const list = logRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [log.length]);

  function reset(next: number, typed: boolean) {
    const item = scenarios[next];
    setIndex(next);
    setSent(null);
    setPhase("draft");
    setTraced(0);
    setTasks([...item.checks]);
    setChecked(0);
    setApplied(0);
    setView("conversation");
    setSelection(null);
    setLog([]);
    setCommand("");
    setCommandTarget(null);
    setCommandError(null);
    startedAt.current = 0;
    if (typed) { setDraft(""); setTarget(item.prompt); } else { setDraft(item.prompt); setTarget(null); }
  }

  function send() {
    if (!draft.trim() || target !== null) return;
    startedAt.current = Date.now();
    setSent(draft.trim());
    setDraft("");
    setLog([]);
    note(`Request: “${draft.trim()}” · read only`);
    setTraced(0);
    setPhase("tracing");
  }

  function openFinding() {
    setSelection({ file: scenario.findingFile, row: scenario.files[scenario.findingFile].marked[0] ?? null });
    setView("sources");
  }

  function choosePlan(askboss: boolean) {
    setTasks(askboss ? [`Use ${scenario.files[0].name} as the baseline`, ...scenario.checks] : [...scenario.checks]);
    if (askboss) note("Askboss: to-do list handed over for review");
    setPhase("planned");
    setView("checks");
  }

  function runChecks() {
    if (!activeTasks.length) return;
    note(`Running ${activeTasks.length} checks`);
    setChecked(0);
    setPhase("checking");
    setView("conversation");
  }

  function submitApply() {
    if (command.trim().toUpperCase() !== applyPhrase) {
      setCommandError(`That does not match the preview code. Type ${applyPhrase}. Nothing was changed.`);
      return;
    }
    setCommandError(null);
    note(`Operator confirmed ${applyPhrase} for ${scenario.target}`);
    setApplied(0);
    setPhase("applying");
  }

  const status = phase === "tracing"
    ? `fskill ${scenario.trace[Math.min(traced, scenario.trace.length - 1)].command}`
    : phase === "checking" ? `Running check ${Math.min(checked + 1, activeTasks.length)} of ${activeTasks.length}`
    : phase === "preview" ? "Preview ready · waiting for operator"
    : phase === "applying" ? "Operator applying"
    : phase === "applied" ? "Applied · receipt saved"
    : "Read only";

  const selectedFile = selection ? scenario.files[selection.file] : null;
  const selectedRow = selectedFile && selection?.row != null ? selectedFile.rows[selection.row] : null;
  const shownFile = selection?.file ?? (found ? scenario.findingFile : 0);

  return (
    <div ref={stageRef} className="fs-stage" onPointerMove={tilt} onPointerLeave={untilt}>
      <motion.div
        className="fs-window"
        initial={reduced ? false : { opacity: 0, y: 48, scale: .95, rotateX: 10 }}
        animate={reduced ? { opacity: 1, y: 0, scale: 1, rotateX: 0 } : undefined}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        viewport={{ once: true, amount: .2 }}
        transition={{ duration: reduced ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="fs-spot" aria-hidden="true" />
        <header className="fs-topbar">
          <div className="fs-dots" aria-hidden="true"><i /><i /><i /></div>
          <div className="fs-brand"><FskillMark /><span>fskill</span></div>
          <div className="fs-tabs" role="tablist" aria-label="Example reviews">
            {scenarios.map((item, i) => {
              const Icon = item.icon;
              const selected = i === index;
              return (
                <button key={item.title} type="button" role="tab" aria-selected={selected} className={selected ? "fs-tab is-selected" : "fs-tab"} onClick={() => { setAutoplay(false); reset(i, true); }}>
                  <Icon size={16} weight={selected ? "fill" : "regular"} aria-hidden="true" />
                  <span>{item.title}</span>
                  {selected && <motion.span layoutId={reduced ? undefined : "fs-tab-indicator"} className="fs-tab-indicator" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                </button>
              );
            })}
          </div>
          <span className="fs-status" aria-live="polite">{(phase === "tracing" || phase === "checking" || phase === "applying") && <span className="fs-loader" aria-hidden="true" />}{status}</span>
        </header>

        <div className="fs-body">
          <nav className="fs-sidebar" aria-label="Review sections">
            {views.map((item) => {
              const Icon = item.icon;
              const selected = view === item.id;
              const badge = item.id === "checks" && atLeast(phase, "planned") ? `${Math.min(checked, activeTasks.length)}/${activeTasks.length}` : item.id === "approval" && ready ? (phase === "applied" ? "done" : "1") : item.id === "sources" && found ? `${scenario.files.length}` : null;
              return (
                <button key={item.id} type="button" aria-current={selected ? "page" : undefined} className={selected ? "fs-nav is-selected" : "fs-nav"} onClick={() => setView(item.id)}>
                  {selected && <motion.span layoutId={reduced ? undefined : "fs-nav-indicator"} className="fs-nav-indicator" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                  <Icon size={18} weight={selected ? "fill" : "regular"} aria-hidden="true" />
                  <span>{item.label}</span>
                  {badge && <small className="fs-nav-badge">{badge}</small>}
                </button>
              );
            })}
          </nav>

          <div className="fs-main">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                className="fs-view"
                initial={reduced ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, y: -6, filter: "blur(3px)" }}
                transition={{ duration: reduced ? 0 : .32, ease: [0.16, 1, 0.3, 1] }}
              >
                {view === "conversation" && (
                  <div className="fs-thread">
                    <div className="fs-thread-head">
                      <ActiveIcon size={18} aria-hidden="true" /><strong>{scenario.title}</strong>
                      {phase !== "applied" && <button type="button" className="fs-btn fs-btn-ghost fs-btn-icon" aria-pressed={autoplay} onClick={() => setAutoplay(!autoplay)}>{autoplay ? <Stop size={15} weight="fill" aria-hidden="true" /> : <Play size={15} weight="fill" aria-hidden="true" />}{autoplay ? "Stop" : "Play the review"}</button>}
                      {phase !== "draft" && <button type="button" className="fs-btn fs-btn-ghost fs-btn-icon" onClick={() => { setAutoplay(false); reset(index, false); }}><ArrowCounterClockwise size={15} aria-hidden="true" />Restart</button>}
                    </div>

                    {phase === "draft" && <div className="fs-empty"><p>Send the message below, or press Play to watch the whole review from question to applied correction.</p></div>}
                    {sent && <p className="fs-user">{sent}</p>}

                    {atLeast(phase, "tracing") && (
                      <ol className="fs-trace" aria-label="What Fskill ran">
                        {scenario.trace.slice(0, Math.min(traced + (phase === "tracing" ? 1 : 0), scenario.trace.length)).map((step, i) => {
                          const done = i < traced;
                          return (
                            <motion.li key={step.command} className={done ? "is-done" : ""} initial={reduced ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .25 }}>
                              <code><span aria-hidden="true">$</span> fskill {step.command}</code>
                              <span>{done ? step.result : <><span className="fs-loader" aria-hidden="true" />reading…</>}</span>
                            </motion.li>
                          );
                        })}
                      </ol>
                    )}

                    {found && (
                      <motion.p className="fs-reply" initial={reduced ? false : { opacity: .55, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
                        {scenario.finding[0]}<button type="button" className="finding-amount" aria-label={`Open the source row for ${scenario.finding[1]}`} onClick={openFinding}>{scenario.finding[1]}</button>{scenario.finding[2]}
                      </motion.p>
                    )}

                    {phase === "finding" && (
                      <div className="fs-actions">
                        <button type="button" className="fs-btn" onClick={() => choosePlan(false)}><CheckSquare size={16} aria-hidden="true" />Use the recommended plan</button>
                        <button type="button" className="fs-btn fs-btn-ghost" onClick={() => choosePlan(true)}>Plan it with Askboss</button>
                        <button type="button" className="fs-btn fs-btn-ghost" onClick={openFinding}><FileText size={16} aria-hidden="true" />Show the source row</button>
                      </div>
                    )}
                    {phase === "planned" && <div className="fs-actions"><p>The plan is in Checks. Edit it, then run it.</p><button type="button" className="fs-btn" onClick={() => setView("checks")}><CheckSquare size={16} aria-hidden="true" />Open the checks</button></div>}
                    {phase === "checking" && <div className="fs-status-line" role="status"><span className="fs-loader" aria-hidden="true" />Check {Math.min(checked + 1, activeTasks.length)} of {activeTasks.length}: {activeTasks[Math.min(checked, activeTasks.length - 1)]}</div>}

                    {ready && (
                      <motion.div initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="fs-preview">
                        <p className="fs-preview-file"><FileText size={15} aria-hidden="true" />{scenario.preview.title}</p>
                        <div className="fs-delta"><span>{scenario.balance.before}</span><i aria-hidden="true">→</i><strong>{scenario.balance.after}</strong></div>
                        <strong>{scenario.preview.summary}</strong>
                        <p>{phase === "applied" ? `${scenario.target} was changed by the operator, with a verified backup and a receipt.` : `${scenario.target} has not been changed. Approval code ${scenario.code} is bound to this preview.`}</p>
                        {phase === "applied" ? <p role="status" className="fs-approved">Applied by the operator · receipt saved.</p> : phase === "preview" && <div className="fs-actions"><button type="button" className="fs-btn" onClick={() => setView("approval")}><SealCheck size={16} aria-hidden="true" />Hand it to the operator</button></div>}
                      </motion.div>
                    )}

                    {phase === "draft" && (
                      <form className="fs-composer" onSubmit={(event) => { event.preventDefault(); send(); }}>
                        <label className="fs-field"><span className="sr-only">Message to Fskill</span><textarea rows={2} value={draft} placeholder="Ask about these files" onChange={(event) => { setTarget(null); setDraft(event.target.value); }} /></label>
                        <button type="submit" className="fs-btn fs-btn-send" disabled={target !== null || !draft.trim()}><PaperPlaneRight size={16} aria-hidden="true" />Send</button>
                      </form>
                    )}
                  </div>
                )}

                {view === "sources" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Source files · read only</p>
                    <div className="fs-file-row">
                      {scenario.files.map((file, i) => (
                        <button key={file.name} type="button" className={shownFile === i ? "fs-file is-selected" : "fs-file"} aria-pressed={shownFile === i} onClick={() => setSelection({ file: i, row: found ? file.marked[0] ?? null : null })}>
                          <FileText size={20} aria-hidden="true" />
                          <span>{file.name}</span>
                          <small>{file.sheet}</small>
                        </button>
                      ))}
                    </div>
                    <SheetGrid file={scenario.files[shownFile]} showMarks={found} selectedRow={selection?.file === shownFile ? selection.row : null} onSelect={(row) => setSelection({ file: shownFile, row })} />
                    <p className="fs-hint">{found ? "Highlighted rows are the ones behind the finding. Select any row to see it in Source details." : "Send the request first. Fskill reads the files without changing them."}</p>
                  </div>
                )}

                {view === "checks" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Checks · {activeTasks.length}{phase === "planned" ? " · edit before running" : ""}</p>
                    {!atLeast(phase, "planned") && <p className="fs-hint">{found ? "Choose a plan in the conversation first." : "The plan appears here after the first finding."}</p>}
                    {atLeast(phase, "planned") && tasks.map((task, i) => {
                      const done = atLeast(phase, "checking") && i < checked;
                      const locked = phase !== "planned";
                      return (
                        <div key={i} className={done ? "fs-check is-done" : "fs-check"}>
                          <span className="fs-check-state" aria-hidden="true"><CheckSquare size={18} weight={done ? "fill" : "regular"} /></span>
                          <label className="fs-check-text"><span className="sr-only">Check {i + 1}</span><textarea rows={2} value={task} readOnly={locked} onChange={(event) => setTasks(tasks.map((value, j) => (j === i ? event.target.value : value)))} /></label>
                          {!locked && <button type="button" className="fs-btn fs-btn-ghost fs-btn-icon" aria-label={`Remove check ${i + 1}`} onClick={() => setTasks(tasks.filter((_, j) => j !== i))}>Remove</button>}
                        </div>
                      );
                    })}
                    {phase === "planned" && (
                      <div className="fs-actions">
                        <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setTasks([...tasks, ""])}>Add a check</button>
                        <button type="button" className="fs-btn" disabled={!activeTasks.length} onClick={runChecks}><CheckSquare size={16} aria-hidden="true" />Run these checks</button>
                      </div>
                    )}
                  </div>
                )}

                {view === "approval" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Approval · operator</p>
                    <div className="fs-approval-card">
                      <SealCheck size={28} weight="duotone" aria-hidden="true" />
                      <div>
                        <strong>{phase === "applied" ? "Applied with a receipt" : ready ? "Waiting for the operator" : "Nothing to approve yet"}</strong>
                        <p>{ready ? "The agent stops at the preview. A person applies it from a separate terminal by typing the code bound to that preview." : "Run the checks first. Fskill only prepares a preview; it never changes a workbook on its own."}</p>
                      </div>
                    </div>
                    {ready && (
                      <div className="fs-term" aria-label="Operator terminal">
                        <div className="fs-term-bar"><Terminal size={15} aria-hidden="true" /><span>operator · separate terminal</span></div>
                        <p><span className="fs-term-prompt">$</span> fskill operator apply “{scenario.target}”</p>
                        <p className="fs-term-dim">preview  {scenario.preview.title}</p>
                        <p className="fs-term-dim">code     <b>{scenario.code}</b></p>
                        {phase === "preview" ? (
                          <form className="fs-term-input" onSubmit={(event) => { event.preventDefault(); submitApply(); }}>
                            <label><span className="fs-term-prompt" aria-hidden="true">&gt;</span><span className="sr-only">Type {applyPhrase} to apply</span><input value={command} placeholder={`Type ${applyPhrase}`} spellCheck={false} autoComplete="off" onChange={(event) => { setCommandTarget(null); setCommandError(null); setCommand(event.target.value); }} /></label>
                            <button type="submit" className="fs-btn fs-btn-icon" disabled={!command.trim() || commandTarget !== null}><LockSimple size={15} aria-hidden="true" />Apply</button>
                          </form>
                        ) : <p><span className="fs-term-prompt">&gt;</span> {applyPhrase}</p>}
                        {commandError && <p role="alert" className="fs-term-error">{commandError}</p>}
                        {atLeast(phase, "applying") && (
                          <ol className="fs-steps">
                            {applySteps.map((step, i) => (
                              <li key={step} className={i < applied ? "is-done" : i === applied && phase === "applying" ? "is-active" : ""}>
                                {i < applied ? <CheckSquare size={15} weight="fill" aria-hidden="true" /> : i === applied && phase === "applying" ? <span className="fs-loader" aria-hidden="true" /> : <span className="fs-step-dot" aria-hidden="true" />}
                                {step}
                              </li>
                            ))}
                          </ol>
                        )}
                        {phase === "preview" && !command && <button type="button" className="fs-btn fs-btn-ghost fs-btn-icon" onClick={() => setCommandTarget(applyPhrase)}>Type it for me</button>}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside className="fs-inspector" aria-label="Review evidence">
            <div className="fs-inspector-body" aria-live="polite">
              <p className="fs-section-title">Source details</p>
              {found && (
                <div className="fs-proof">
                  <div className="workbook-proof">
                    <div className="workbook-proof-heading"><strong>{scenario.balance.label}</strong><span>{phase === "applied" ? "Applied" : ready ? "Correction preview" : "Difference found"}</span></div>
                    <dl className="workbook-proof-totals">
                      <div><dt>Original difference</dt><dd>{scenario.balance.before}</dd></div>
                      {ready && <motion.div initial={reduced ? false : { opacity: .4, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .24 }}><dt>After correction</dt><dd>{scenario.balance.after}</dd></motion.div>}
                    </dl>
                  </div>
                </div>
              )}
              <AnimatePresence mode="wait" initial={false}>
                {selectedFile && selectedRow ? (
                  <motion.div key={`${selection?.file}-${selection?.row}`} className="fs-record" initial={reduced ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
                    <strong>{selectedFile.name}</strong>
                    <p className="fs-record-ref">{selectedFile.sheet}!A{selectedFile.firstRow + (selection?.row ?? 0)}:{column(selectedFile.columns.length - 1)}{selectedFile.firstRow + (selection?.row ?? 0)}</p>
                    <dl className="fs-record-cells">{selectedFile.columns.map((name, i) => <div key={name}><dt>{name}</dt><dd>{selectedRow[i]}</dd></div>)}</dl>
                    {found && selectedFile.marked.includes(selection?.row ?? -1) && <p>{selectedFile.note}</p>}
                  </motion.div>
                ) : (
                  <p key="hint" className="fs-hint">{found ? "Select the underlined reference or a spreadsheet row to see where the figure comes from." : "Every figure Fskill reports is tied to a file, sheet and row. They appear here."}</p>
                )}
              </AnimatePresence>
              <p className="fs-section-title fs-log-title">Run log · {log.length}</p>
              {log.length ? (
                <ol ref={logRef} className="fs-log">
                  {log.map((entry) => (
                    <motion.li key={entry.id} className={entry.tone ? `is-${entry.tone}` : ""} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
                      <time>{entry.at}</time><span>{entry.text}</span>
                    </motion.li>
                  ))}
                </ol>
              ) : <p className="fs-hint">Empty until the review starts.</p>}
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}
