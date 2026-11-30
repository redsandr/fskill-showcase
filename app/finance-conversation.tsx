"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionText } from "./motion-presentation";

const examples = [
  { title: "Workbook comparison", prompt: "Do the workbooks match?", files: ["Old workbook.xlsx", "New workbook.xlsx"], result: "5 of 6 totals match. The February total for South Branch is Rp4,330,500 lower in the new workbook." },
  { title: "Petty cash review", prompt: "Is anything missing from the ledger?", files: ["Cash log.xlsx", "Ledger.xlsx"], result: "Receipt KK-017 for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry." },
  { title: "Duplicate sale", prompt: "Was this sale recorded twice?", files: ["Sales.xlsx", "Ledger.xlsx"], result: "Journals JU-0302 and JU-0303 both record the same Rp5,760,000 sale. Review the source entries before reversing either journal." },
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

function WorkbookEvidence({ preview, approved, reviewing, pulse, reduced }: Readonly<{
  preview: boolean;
  approved: boolean;
  reviewing: boolean;
  pulse: number;
  reduced: boolean | null;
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
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const fileDetailsRef = useRef<HTMLDivElement>(null);
  const inlineProofRef = useRef<HTMLDivElement>(null);
  const [proofPulse, setProofPulse] = useState(0);
  const [reviewingPreview, setReviewingPreview] = useState(false);
  const [mode, setMode] = useState<"initial" | "detail">("initial");
  const workbook = example === examples[0];
  const ready = phase === "preview" || phase === "approved";
  const proof = workbook && (proofPulse > 0 || ready || reviewingPreview);
  const showFinding = !["draft", "loading"].includes(phase) || (phase === "loading" && outcome !== "finding");
  const record = selectedFile === null ? null : evidenceByExample[example.title][selectedFile];
  const statuses = ["Reading your request", "Using Fskill", outcome === "finding" && workbook ? "Comparing workbook totals" : "Checking the source records"];
  const activeTasks = tasks.filter((task) => task.trim());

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
    setEvidenceOpen(false);
    setExample(next);
    setDraft("");
    setTarget(next.prompt);
    setMode("initial");
    setSent([]);
    setTasks(checks);
    setCompleted([]);
    setPhase("draft");
  }

  function inspectLedger() {
    setSelectedFile(1);
    setEvidenceOpen(true);
    requestAnimationFrame(() => {
      const target = window.matchMedia("(min-width: 960px)").matches ? fileDetailsRef.current : inlineProofRef.current;
      target?.focus();
    });
  }

  function inspectDifference() {
    setSelectedFile(0);
    setProofPulse((count) => count + 1);
    requestAnimationFrame(() => {
      const target = window.matchMedia("(min-width: 960px)").matches ? fileDetailsRef.current : inlineProofRef.current;
      target?.focus({ preventScroll: true });
      if (target && !window.matchMedia("(min-width: 960px)").matches) target.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
    });
  }

  const proofPanel = <WorkbookEvidence preview={ready} approved={phase === "approved"} reviewing={reviewingPreview} pulse={proofPulse} reduced={reduced} />;

  return (
    <section className="conversation-section" id="demos" aria-labelledby="try-title">
      <MotionText as="h2" id="try-title" mode="words">Try Fskill in action</MotionText>
      <div className="conversation">
        <nav className="conversation-history" aria-label="Example conversations">
          <label className="conversation-mobile-select">
            <span>Conversation</span>
            <select value={example.title} onChange={(event) => {
              const next = examples.find((item) => item.title === event.target.value);
              if (next) open(next);
            }}>
              {examples.map((item) => <option key={item.title}>{item.title}</option>)}
            </select>
          </label>
          <div className="conversation-desktop-list">
            <p>Conversations</p>
            {examples.map((item) => <button type="button" key={item.title} aria-pressed={item === example} onClick={() => open(item)}>
              {item === example && <motion.span aria-hidden="true" layoutId={reduced ? undefined : "active-demo-conversation"} className="conversation-selection" transition={{ type: "spring", stiffness: 460, damping: 36 }} />}
              <span>{item.title}</span>
            </button>)}
          </div>
        </nav>
        <div className="conversation-main"><header className="conversation-title"><strong>{example.title}</strong>{phase !== "draft" && <button type="button" className="conversation-reset" onClick={() => open(example)}>Restart</button>}</header>

          {phase === "draft" && <div className="conversation-welcome"><p>Send the message below to start the review.</p></div>}
          {sent[0] && <p className="conversation-user">{sent[0]}</p>}
          {showFinding && <motion.p className="conversation-reply" initial={reduced ? false : { opacity: .55, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>{workbook ? <>5 of 6 totals match. The February total for South Branch is <button type="button" className="finding-amount" aria-label="Inspect Rp4,330,500 difference" onClick={inspectDifference}>Rp4,330,500</button> lower in the new workbook.</> : example.title === "Petty cash review" ? <>Receipt <button type="button" className="finding-amount" onClick={inspectLedger}>KK-017</button> for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry.</> : <>Journals <button type="button" className="finding-amount" onClick={inspectLedger}>JU-0302 and JU-0303</button> both record the same Rp5,760,000 sale. Review the source entries before reversing either journal.</>}</motion.p>}{proof && <div ref={inlineProofRef} tabIndex={-1} className="workbook-proof-inline" aria-label="Workbook evidence">{proofPanel}</div>}{!workbook && selectedFile === 1 && record && <div ref={inlineProofRef} tabIndex={-1} className="workbook-proof-inline" aria-label="Ledger evidence"><div className="workbook-proof"><strong>{record.title}</strong><p>{record.note}</p></div></div>}{sent[1] && <p className="conversation-user">{sent[1]}</p>}
          {phase === "loading" && <div className="conversation-status" role="status"><span className="conversation-loader" aria-hidden="true" />{statuses[status]}</div>}
          {phase === "finding" && !workbook && <div className="conversation-actions"><button type="button" onClick={inspectLedger}>Show ledger evidence</button><Link className="conversation-feature" href={example.title === "Petty cash review" ? "/features/missing-transaction" : "/features/duplicate-sale"}>See the full review</Link></div>}
          {phase === "finding" && workbook && <div className="conversation-actions">
            <button type="button" onClick={() => setPhase("plan")}>Use the recommended plan</button>
            <button type="button" onClick={() => setPhase("baseline")}>Plan the review with Askboss</button>
            <button type="button" onClick={() => { setMode("detail"); setDraft(""); setTarget("Show me the transaction behind the difference."); }}>Write my own request</button>
          </div>}
          {phase === "baseline" && <div className="conversation-actions"><p>Askboss: Which workbook should I use as the baseline?</p><button type="button" onClick={() => { setTasks(["Use the old workbook as the baseline", ...checks]); setPhase("plan"); }}>Use the old workbook</button></div>}
          {phase === "plan" && <div className="conversation-plan">
            <p>Review the tasks before Fskill runs them.</p>
            {tasks.map((task, i) => <div className="conversation-task" key={i}>
              <textarea rows={2} aria-label={"Task " + (i + 1)} value={task} onChange={(event) => setTasks(tasks.map((value, j) => j === i ? event.target.value : value))} />
              <button type="button" aria-label={"Remove task " + (i + 1)} onClick={() => setTasks(tasks.filter((_, j) => j !== i))}>Remove</button>
            </div>)}
            <div className="conversation-actions"><button type="button" onClick={() => setTasks([...tasks, ""])}>Add a task</button>
            <button type="button" disabled={!activeTasks.length} onClick={() => {
              setCompleted(activeTasks);
              load(checks.every((check) => activeTasks.includes(check)) ? "preview" : "detail");
            }}>Run these checks</button></div>
          </div>}
          {phase === "detail" && <div className="conversation-actions">
            {completed.length ? <><p>The submitted checklist is shown below. The full comparison preview requires the three original checks.</p><ul>{completed.map((task, i) => <li key={i}>{task}</li>)}</ul></> : <><p>{detail}</p><button type="button" onClick={() => load("preview")}>Preview correction</button></>}
            {completed.length > 0 && <button type="button" onClick={() => setPhase("plan")}>Back to checklist</button>}
          </div>}
          {ready && <motion.div initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="conversation-preview">
            <p>{detail}</p><strong>All six totals match in the preview.</strong>
            <p>Neither workbook has been changed.</p>
            {phase === "approved" ? <p role="status">Switch approved.</p> : <div className="conversation-actions"><button type="button" onClick={() => setPhase("approved")}>Approve the switch</button><button type="button" onClick={() => { setCompleted([]); setReviewingPreview(true); setPhase("detail"); inspectDifference(); }}>Keep reviewing</button></div>}
          </motion.div>}
          {(phase === "draft" || (phase === "finding" && mode === "detail")) && <form className="conversation-composer" onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim() || target !== null) return;
            setSent((messages) => [...messages, draft.trim()]);
            setDraft("");
            load(mode === "detail" ? "detail" : "finding");
          }}>
            <div className="composer-field"><textarea rows={2} aria-label="Message to Fskill" value={draft} placeholder="Ask about these files" onChange={(event) => { setTarget(null); setDraft(event.target.value); }} />{draft && <span className="composer-caret" aria-hidden="true">{draft}<i /></span>}</div>
            <button type="submit" disabled={target !== null || !draft.trim()}>Send</button>
          </form>}
        </div>
        <aside className="conversation-evidence" aria-label="Review evidence">
          <button type="button" className="conversation-evidence-toggle" aria-expanded={evidenceOpen} aria-controls="conversation-records" onClick={() => setEvidenceOpen(!evidenceOpen)}>{evidenceOpen ? "Hide source files" : "Show source files"} <span>{example.files.length}</span></button>
          <div id="conversation-records" className={"conversation-records" + (evidenceOpen ? " is-open" : "")}>
            <h3>Source files</h3>
            <ul className="conversation-files">{example.files.map((file, index) => <li key={file}>
              <button type="button" aria-expanded={selectedFile === index} aria-controls="conversation-file-detail" onClick={() => setSelectedFile(selectedFile === index ? null : index)}>{file}</button>
            </li>)}</ul>
            <div id="conversation-file-detail" ref={fileDetailsRef} tabIndex={-1} aria-live="polite">
              <div className="workbook-proof-desktop">{proof && proofPanel}</div><div className={proof ? "workbook-file-note has-proof" : "workbook-file-note"}><AnimatePresence initial={false} mode="wait">
                {record && <motion.div className="conversation-record" key={record.title} initial={reduced ? false : { opacity: .35, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }}><strong>{record.title}</strong><p>{record.note}</p></motion.div>}
              </AnimatePresence>{!record && <p className="conversation-record-hint">Select a file to see the source details.</p>}</div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
