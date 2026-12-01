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
  Copy,
  FileText,
  PaperPlaneRight,
  Receipt,
  SealCheck,
  Table,
} from "@phosphor-icons/react";
import Link from "next/link";
import { MotionText } from "./motion-presentation";
import { MobileDemo } from "./mobile-demo";
import { useIsMobile } from "./use-is-mobile";

const examples = [
  { title: "Workbook comparison", icon: Table, prompt: "Do the workbooks match?", files: ["Old workbook.xlsx", "New workbook.xlsx"], result: "5 of 6 totals match. The February total for South Branch is Rp4,330,500 lower in the new workbook." },
  { title: "Petty cash review", icon: Receipt, prompt: "Is anything missing from the ledger?", files: ["Cash log.xlsx", "Ledger.xlsx"], result: "Receipt KK-017 for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry." },
  { title: "Duplicate sale", icon: Copy, prompt: "Was this sale recorded twice?", files: ["Sales.xlsx", "Ledger.xlsx"], result: "Journals JU-0302 and JU-0303 both record the same Rp5,760,000 sale. Review the source entries before reversing either journal." },
] as const;

const evidenceByExample = {
  "Workbook comparison": [
    { title: "Original workbook", note: "South Branch · February. Contains the sale dated 14 February for Rp4,330,500." },
    { title: "New workbook", note: "South Branch · February. The recap is Rp4,330,500 below the original." },
  ],
  "Petty cash review": [
    { title: "Cash log", note: "Row 18 · Receipt KK-017 for Rp250,000." },
    { title: "Ledger", note: "No matching entry for KK-017." },
  ],
  "Duplicate sale": [
    { title: "Sales workbook", note: "Sale amount: Rp5,760,000." },
    { title: "Ledger", note: "Matching journals: JU-0302 and JU-0303." },
  ],
} as const;

const checks = ["Look for the sale missing from the new workbook", "Check the source transaction", "Preview the corrected totals"];
const detail = "A Rp4,330,500 sale dated 14 February is in the old workbook and missing from the new recap.";

type Phase = "draft" | "loading" | "finding" | "baseline" | "plan" | "detail" | "preview" | "approved";
type Outcome = "finding" | "detail" | "preview";
type View = "conversation" | "sources" | "checks" | "approval";

const views: readonly { id: View; label: string; icon: PhosphorIcon }[] = [
  { id: "conversation", label: "Conversation", icon: ChatCircleText },
  { id: "sources", label: "Source files", icon: FileText },
  { id: "checks", label: "Checks", icon: CheckSquare },
  { id: "approval", label: "Approval", icon: SealCheck },
];

function FskillMark() {
  return (
    <svg className="fs-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--violet-bright)" />
      <path d="M12 24V11.5a4.5 4.5 0 0 1 4.5-4.5H21v4h-4.2a.8.8 0 0 0-.8.8V24z" fill="var(--ink)" />
      <rect x="11" y="15" width="10" height="3.6" rx="1" fill="var(--ink)" />
    </svg>
  );
}

function WorkbookEvidence({ preview, approved, reviewing, pulse, reduced }: Readonly<{
  preview: boolean;
  approved: boolean;
  reviewing: boolean;
  pulse: number;
  reduced: boolean;
}>) {
  return (
    <div className="workbook-proof">
      <div className="workbook-proof-heading"><strong>South Branch · February</strong><span>{approved ? "Switch approved" : preview ? "Correction preview" : reviewing ? "Approval pending" : "Source transaction"}</span></div>
      <div className="workbook-proof-grid">
        <div className="workbook-proof-fields"><span>Date</span><span>Entry</span><span>Amount</span></div>
        <motion.div key={pulse} className="workbook-proof-row" initial={false} animate={pulse > 0 && !reduced ? { backgroundColor: ["#614680", "#332442"] } : undefined} transition={{ duration: .85 }}><span>14 February</span><span>Sale</span><strong>Rp4,330,500</strong></motion.div>
      </div>
      <dl className="workbook-proof-totals">
        <div><dt>Original difference</dt><dd>Rp4,330,500 short</dd></div>
        {(preview || reviewing || approved) && <motion.div initial={reduced ? false : { opacity: .4, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .24 }}><dt>After correction</dt><dd>Rp0 difference</dd></motion.div>}
      </dl>
    </div>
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

function DesktopDemo() {
  const reduced = useReducedMotion();
  const [example, setExample] = useState<(typeof examples)[number]>(examples[0]);
  const [draft, setDraft] = useState<string>(examples[0].prompt);
  const [target, setTarget] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("draft");
  const [outcome, setOutcome] = useState<Outcome>("finding");
  const [status, setStatus] = useState(0);
  const [tasks, setTasks] = useState(checks);
  const [completed, setCompleted] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<number | null>(null);
  const [proofPulse, setProofPulse] = useState(0);
  const [reviewingPreview, setReviewingPreview] = useState(false);
  const [mode, setMode] = useState<"initial" | "detail">("initial");
  const [view, setView] = useState<View>("conversation");
  const workbook = example === examples[0];
  const ready = phase === "preview" || phase === "approved";
  const proof = workbook && (proofPulse > 0 || ready || reviewingPreview);
  const showFinding = !["draft", "loading"].includes(phase) || (phase === "loading" && outcome !== "finding");
  const record = selectedFile === null ? null : evidenceByExample[example.title][selectedFile];
  const statuses = ["Reading your request", "Using Fskill", outcome === "finding" && workbook ? "Comparing workbook totals" : "Checking the source records"];
  const activeTasks = tasks.filter((task) => task.trim());
  const inspectorRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  function tilt(event: ReactPointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--mx", x.toFixed(3));
    event.currentTarget.style.setProperty("--my", y.toFixed(3));
  }

  function untilt() {
    stageRef.current?.style.setProperty("--mx", "0");
    stageRef.current?.style.setProperty("--my", "0");
  }
  const ActiveIcon = example.icon;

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

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => {
      if (status < 2) setStatus(status + 1);
      else setPhase(outcome);
    }, reduced ? 35 : 380);
    return () => window.clearTimeout(timer);
  }, [phase, status, outcome, reduced]);

  function load(next: Outcome) {
    setOutcome(next);
    setStatus(0);
    setPhase("loading");
  }

  function open(next: (typeof examples)[number]) {
    setSelectedFile(null);
    setProofPulse(0);
    setReviewingPreview(false);
    setExample(next);
    setDraft("");
    setTarget(next.prompt);
    setMode("initial");
    setSent([]);
    setTasks(checks);
    setCompleted([]);
    setPhase("draft");
    setView("conversation");
  }

  function focusInspector() {
    requestAnimationFrame(() => inspectorRef.current?.focus({ preventScroll: true }));
  }

  function inspectLedger() {
    setSelectedFile(1);
    setView("sources");
    focusInspector();
  }

  function inspectDifference() {
    setSelectedFile(0);
    setProofPulse((count) => count + 1);
    setView("sources");
    focusInspector();
  }

  function runChecks() {
    setCompleted(activeTasks);
    load(checks.every((check) => activeTasks.includes(check)) ? "preview" : "detail");
    setView("conversation");
  }

  const proofPanel = <WorkbookEvidence preview={ready} approved={phase === "approved"} reviewing={reviewingPreview} pulse={proofPulse} reduced={reduced} />;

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
            {examples.map((item) => {
              const Icon = item.icon;
              const selected = item === example;
              return (
                <button key={item.title} type="button" role="tab" aria-selected={selected} className={selected ? "fs-tab is-selected" : "fs-tab"} onClick={() => open(item)}>
                  <Icon size={16} weight={selected ? "fill" : "regular"} aria-hidden="true" />
                  <span>{item.title}</span>
                  {selected && <motion.span layoutId={reduced ? undefined : "fs-tab-indicator"} className="fs-tab-indicator" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                </button>
              );
            })}
          </div>
          <span className="fs-status" aria-live="polite">{phase === "loading" ? statuses[status] : ready ? "Preview ready" : "Read only"}</span>
        </header>

        <div className="fs-body">
          <nav className="fs-sidebar" aria-label="Review sections">
            {views.map((item) => {
              const Icon = item.icon;
              const selected = view === item.id;
              return (
                <button key={item.id} type="button" aria-current={selected ? "page" : undefined} className={selected ? "fs-nav is-selected" : "fs-nav"} onClick={() => setView(item.id)}>
                  {selected && <motion.span layoutId={reduced ? undefined : "fs-nav-indicator"} className="fs-nav-indicator" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                  <Icon size={18} weight={selected ? "fill" : "regular"} aria-hidden="true" />
                  <span>{item.label}</span>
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
                    <div className="fs-thread-head"><ActiveIcon size={18} aria-hidden="true" /><strong>{example.title}</strong>{phase !== "draft" && <button type="button" className="fs-btn fs-btn-ghost" onClick={() => open(example)}><ArrowCounterClockwise size={16} aria-hidden="true" />Restart</button>}</div>

                    {phase === "draft" && <div className="fs-empty"><p>Send the message below to start the review.</p></div>}
                    {sent[0] && <p className="fs-user">{sent[0]}</p>}
                    {showFinding && <motion.p className="fs-reply" initial={reduced ? false : { opacity: .55, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>{workbook ? <>5 of 6 totals match. The February total for South Branch is <button type="button" className="finding-amount" aria-label="Inspect Rp4,330,500 difference" onClick={inspectDifference}>Rp4,330,500</button> lower in the new workbook.</> : example.title === "Petty cash review" ? <>Receipt <button type="button" className="finding-amount" onClick={inspectLedger}>KK-017</button> for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry.</> : <>Journals <button type="button" className="finding-amount" onClick={inspectLedger}>JU-0302 and JU-0303</button> both record the same Rp5,760,000 sale. Review the source entries before reversing either journal.</>}</motion.p>}
                    {sent[1] && <p className="fs-user">{sent[1]}</p>}
                    {phase === "loading" && <div className="fs-status-line" role="status"><span className="fs-loader" aria-hidden="true" />{statuses[status]}</div>}

                    {phase === "finding" && !workbook && <div className="fs-actions"><button type="button" className="fs-btn" onClick={inspectLedger}><FileText size={16} aria-hidden="true" />Show ledger evidence</button><Link className="fs-btn fs-btn-ghost" href={example.title === "Petty cash review" ? "/features/missing-transaction" : "/features/duplicate-sale"}>See the full review</Link></div>}
                    {phase === "finding" && workbook && <div className="fs-actions">
                      <button type="button" className="fs-btn" onClick={() => { setPhase("plan"); setView("checks"); }}><CheckSquare size={16} aria-hidden="true" />Use the recommended plan</button>
                      <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setPhase("baseline")}>Plan the review with Askboss</button>
                      <button type="button" className="fs-btn fs-btn-ghost" onClick={() => { setMode("detail"); setDraft(""); setTarget("Show me the transaction behind the difference."); }}>Write my own request</button>
                    </div>}
                    {phase === "baseline" && <div className="fs-actions"><p>Askboss: Which workbook should I use as the baseline?</p><button type="button" className="fs-btn" onClick={() => { setTasks(["Use the old workbook as the baseline", ...checks]); setPhase("plan"); setView("checks"); }}>Use the old workbook</button></div>}
                    {phase === "detail" && <div className="fs-actions">
                      {completed.length ? <p>The submitted checklist is shown in Checks. The full comparison preview requires the three original checks.</p> : <><p>{detail}</p><button type="button" className="fs-btn" onClick={() => load("preview")}>Preview correction</button></>}
                    </div>}
                    {ready && <motion.div initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="fs-preview">
                      <p>{detail}</p><strong>All six totals match in the preview.</strong>
                      <p>Neither workbook has been changed.</p>
                      {phase === "approved" ? <p role="status" className="fs-approved">Switch approved.</p> : <div className="fs-actions"><button type="button" className="fs-btn" onClick={() => setView("approval")}><SealCheck size={16} aria-hidden="true" />Review the approval</button></div>}
                    </motion.div>}

                    {(phase === "draft" || (phase === "finding" && mode === "detail")) && <form className="fs-composer" onSubmit={(event) => {
                      event.preventDefault();
                      if (!draft.trim() || target !== null) return;
                      setSent((messages) => [...messages, draft.trim()]);
                      setDraft("");
                      load(mode === "detail" ? "detail" : "finding");
                    }}>
                      <label className="fs-field"><span className="sr-only">Message to Fskill</span><textarea rows={2} value={draft} placeholder="Ask about these files" onChange={(event) => { setTarget(null); setDraft(event.target.value); }} /></label>
                      <button type="submit" className="fs-btn fs-btn-send" disabled={target !== null || !draft.trim()}><PaperPlaneRight size={16} aria-hidden="true" />Send</button>
                    </form>}
                  </div>
                )}

                {view === "sources" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Source files for {example.title.toLowerCase()}</p>
                    {example.files.map((file, index) => (
                      <button key={file} type="button" className={selectedFile === index ? "fs-file is-selected" : "fs-file"} aria-pressed={selectedFile === index} onClick={() => { setSelectedFile(index); focusInspector(); }}>
                        <FileText size={20} aria-hidden="true" />
                        <span>{file}</span>
                        <small>{selectedFile === index ? "Open" : "Select"}</small>
                      </button>
                    ))}
                  </div>
                )}

                {view === "checks" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Checks · {tasks.length}</p>
                    {tasks.map((task, index) => {
                      const done = completed.includes(task);
                      return (
                        <div key={index} className={done ? "fs-check is-done" : "fs-check"}>
                          <span className="fs-check-state" aria-hidden="true"><CheckSquare size={18} weight={done ? "fill" : "regular"} /></span>
                          <label className="fs-check-text"><span className="sr-only">Check {index + 1}</span><textarea rows={2} value={task} onChange={(event) => setTasks(tasks.map((value, j) => (j === index ? event.target.value : value)))} /></label>
                          <button type="button" className="fs-btn fs-btn-ghost fs-btn-icon" aria-label={`Remove check ${index + 1}`} onClick={() => setTasks(tasks.filter((_, j) => j !== index))}>Remove</button>
                        </div>
                      );
                    })}
                    <div className="fs-actions">
                      <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setTasks([...tasks, ""])}>Add a check</button>
                      <button type="button" className="fs-btn" disabled={!activeTasks.length} onClick={runChecks}><CheckSquare size={16} aria-hidden="true" />Run these checks</button>
                    </div>
                  </div>
                )}

                {view === "approval" && (
                  <div className="fs-list">
                    <p className="fs-section-title">Approval</p>
                    <div className="fs-approval-card">
                      <SealCheck size={28} weight="duotone" aria-hidden="true" />
                      <div>
                        <strong>{phase === "approved" ? "Switch approved" : ready ? "Waiting for your approval" : "Nothing to approve yet"}</strong>
                        <p>{ready ? "Fskill prepared a preview. Neither workbook has been changed until you approve." : "Run the checks first. Fskill only prepares a preview; it never changes a workbook on its own."}</p>
                      </div>
                    </div>
                    {ready && phase !== "approved" && <div className="fs-actions"><button type="button" className="fs-btn" onClick={() => setPhase("approved")}><SealCheck size={16} aria-hidden="true" />Approve the switch</button><button type="button" className="fs-btn fs-btn-ghost" onClick={() => { setCompleted([]); setReviewingPreview(true); setPhase("detail"); inspectDifference(); }}>Keep reviewing</button></div>}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside className="fs-inspector" aria-label="Review evidence">
            <div ref={inspectorRef} tabIndex={-1} className="fs-inspector-body" aria-live="polite">
              <p className="fs-section-title">Source details</p>
              {proof && <div className="fs-proof">{proofPanel}</div>}
              <AnimatePresence mode="wait" initial={false}>
                {record ? (
                  <motion.div key={record.title} className="fs-record" initial={reduced ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
                    <strong>{record.title}</strong>
                    <p>{record.note}</p>
                  </motion.div>
                ) : (
                  <p className="fs-hint">Select a source file or a finding to see its details here.</p>
                )}
              </AnimatePresence>
              {selectedFile !== null && <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setSelectedFile(null)}>Clear selection</button>}
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}
