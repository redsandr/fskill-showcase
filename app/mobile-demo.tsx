"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { ArrowCounterClockwise, CaretRight, CheckSquare, FileText, LockSimple, PaperPlaneRight, SealCheck, X } from "@phosphor-icons/react";
import { applySteps, scenarios } from "./demo-scenarios";

type Sheet = "evidence" | "checks" | "approval" | null;

const sheetTitle: Readonly<Record<Exclude<Sheet, null>, string>> = { evidence: "Source rows", checks: "Checks", approval: "Operator approval" };
const column = (index: number) => String.fromCharCode(65 + index);

export function MobileDemo() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [draft, setDraft] = useState("");
  const [checked, setChecked] = useState(0);
  const [applied, setApplied] = useState(-1);
  const script = scenarios[index];
  const traceCount = script.trace.length;
  const replyAt = traceCount + 2;
  const sourceAt = traceCount + 3;
  const file = script.files[script.findingFile];
  const row = file.marked[0] ?? 0;
  const checksDone = checked >= script.checks.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "center center"] });
  const deviceRotate = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const deviceScale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const deviceLift = useTransform(scrollYProgress, [0, 1], [70, 0]);

  // The conversation plays out: question, each command, the finding, the source.
  useEffect(() => {
    setRevealed(0);
    const delays = Array.from({ length: sourceAt }, (_, step) => (reduced ? 0 : 350 + step * 620));
    const timers = delays.map((delay, step) => window.setTimeout(() => setRevealed(step + 1), delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [index, run, reduced, sourceAt]);

  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTo({ top: thread.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [revealed, applied, sheet, reduced]);

  // Checks tick off while their sheet is open.
  useEffect(() => {
    if (sheet !== "checks" || checksDone) return;
    const timer = window.setTimeout(() => setChecked((count) => count + 1), reduced ? 30 : 520);
    return () => window.clearTimeout(timer);
  }, [sheet, checked, checksDone, reduced]);

  // The operator applies the preview one step at a time.
  useEffect(() => {
    if (applied < 0 || applied >= applySteps.length) return;
    const timer = window.setTimeout(() => setApplied((step) => step + 1), reduced ? 30 : 650);
    return () => window.clearTimeout(timer);
  }, [applied, reduced]);

  function restart(next: number) {
    setSheet(null);
    setChecked(0);
    setApplied(-1);
    setIndex(next);
    setRun((count) => count + 1);
  }

  const chips: { id: Exclude<Sheet, null>; label: string; icon: PhosphorIcon }[] = [
    { id: "evidence", label: "Evidence", icon: FileText },
    { id: "checks", label: checksDone ? "Checks ✓" : "Checks", icon: CheckSquare },
    { id: "approval", label: applied >= applySteps.length ? "Applied" : "Approval", icon: SealCheck },
  ];
  const liveLabel = applied >= applySteps.length ? "Applied" : applied >= 0 ? "Operator applying" : checksDone ? "Preview ready" : revealed > 1 && revealed < replyAt ? "Reading files" : "Read only";

  return (
    <div className="ph-stage" ref={stageRef} aria-label="Fskill demo, phone layout">
      <span className="ph-halo" aria-hidden="true" />
      <motion.div className="ph-device" style={reduced ? { rotateX: 0, scale: 1, y: 0 } : { rotateX: deviceRotate, scale: deviceScale, y: deviceLift }}>
        <div className="ph-screen">
          <div className="ph-statusbar" aria-hidden="true"><span>9:41</span><span className="ph-island" /><span className="ph-status-dots"><i /><i /><i /></span></div>

          <header className="ph-appbar">
            <div className="ph-brand"><span className="ph-brand-mark" aria-hidden="true">f</span><div><strong>fskill</strong><small>Finance review</small></div></div>
            <button type="button" className="ph-icon-btn" aria-label="Restart the demo" onClick={() => restart(index)}><ArrowCounterClockwise size={17} aria-hidden="true" /></button>
          </header>

          <div className="ph-tabs" role="tablist" aria-label="Example reviews">
            {scenarios.map((item, i) => {
              const ItemIcon = item.icon;
              const selected = i === index;
              return (
                <button key={item.title} type="button" role="tab" aria-selected={selected} className={selected ? "ph-tab is-selected" : "ph-tab"} onClick={() => restart(i)}>
                  {selected && <motion.span layoutId={reduced ? undefined : "ph-tab-bg"} className="ph-tab-bg" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <ItemIcon size={15} aria-hidden="true" /><span>{item.title}</span>
                </button>
              );
            })}
          </div>

          <div className="ph-thread" ref={threadRef} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${index}-${run}`} className="ph-stack" initial={reduced ? false : { opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: .34, ease: [0.16, 1, 0.3, 1] }}>
                <div className="ph-thread-head"><span>Today</span><span className="ph-live"><i aria-hidden="true" />{liveLabel}</span></div>
                {revealed >= 1 && (
                  <motion.p className="ph-bubble ph-bubble-user" initial={reduced ? false : { opacity: 0, y: 10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 360, damping: 30 }}>{script.prompt}</motion.p>
                )}
                {revealed >= 2 && (
                  <motion.ol className="ph-trace" aria-label="What Fskill ran" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>
                    {script.trace.slice(0, Math.min(revealed - 1, traceCount)).map((step, i) => {
                      const done = revealed - 1 > i + 1 || revealed >= replyAt;
                      return (
                        <motion.li key={step.command} className={done ? "is-done" : ""} initial={reduced ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .25 }}>
                          <code>$ fskill {step.command}</code>
                          <span>{done ? step.result : "reading…"}</span>
                        </motion.li>
                      );
                    })}
                  </motion.ol>
                )}
                {revealed >= replyAt && (
                  <motion.div className="ph-bubble ph-bubble-agent" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 340, damping: 30 }}>
                    <span className="ph-agent-name">Fskill</span>
                    <p>{script.finding.join("")}</p>
                  </motion.div>
                )}
                {revealed >= sourceAt && (
                  <motion.button type="button" className="ph-source" initial={reduced ? false : { opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 26 }} onClick={() => setSheet("evidence")}>
                    <span className="ph-source-icon"><FileText size={18} aria-hidden="true" /></span>
                    <span className="ph-source-text"><strong>{file.name} · {file.sheet}!A{file.firstRow + row}</strong><small>Open the source row</small></span>
                    <CaretRight size={16} weight="bold" className="ph-source-go" aria-hidden="true" />
                  </motion.button>
                )}
                {applied >= applySteps.length && (
                  <motion.div className="ph-bubble ph-bubble-agent" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <span className="ph-agent-name">Operator</span>
                    <p>{script.target} updated from the preview. {script.balance.before} → {script.balance.after}. Backup verified, receipt saved.</p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="ph-chips" role="group" aria-label="Review panels">
            {chips.map((chip) => {
              const ChipIcon = chip.icon;
              return (
                <button key={chip.id} type="button" className="ph-chip" disabled={revealed < sourceAt} aria-pressed={sheet === chip.id} onClick={() => setSheet(chip.id)}>
                  <ChipIcon size={17} aria-hidden="true" /><span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <form className="ph-composer" onSubmit={(event) => { event.preventDefault(); setDraft(""); restart(index); }}>
            <label className="ph-field"><span className="sr-only">Message to Fskill</span><input value={draft} placeholder="Ask about these files" onChange={(event) => setDraft(event.target.value)} /></label>
            <button type="submit" className="ph-send" aria-label="Replay the review"><PaperPlaneRight size={17} aria-hidden="true" /></button>
          </form>
          <div className="ph-home" aria-hidden="true" />

          <AnimatePresence>
            {sheet && <motion.div key="backdrop" className="ph-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(null)} />}
            {sheet && (
              <motion.section key={sheet} className="ph-sheet" role="dialog" aria-modal="true" aria-label={sheetTitle[sheet]} initial={reduced ? false : { y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 36 }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: .6 }} onDragEnd={(_, info) => { if (info.offset.y > 90) setSheet(null); }}>
                <span className="ph-grab" aria-hidden="true" />
                <div className="ph-sheet-head"><strong>{sheet === "evidence" ? file.name : sheetTitle[sheet]}</strong><button type="button" className="ph-icon-btn" aria-label="Close" onClick={() => setSheet(null)}><X size={16} aria-hidden="true" /></button></div>

                {sheet === "evidence" && (
                  <>
                    <p className="ph-ref">{file.sheet}!A{file.firstRow + row}:{column(file.columns.length - 1)}{file.firstRow + row}</p>
                    <dl className="ph-rows">{file.columns.map((name, i) => (
                      <motion.div key={name} initial={reduced ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .08 * i, duration: .3 }}><dt>{name}</dt><dd>{file.rows[row][i]}</dd></motion.div>
                    ))}</dl>
                    <ul className="ph-notes">{script.files.map((item) => <li key={item.name}><strong>{item.name}</strong>{item.note}</li>)}</ul>
                  </>
                )}

                {sheet === "checks" && (
                  <>
                    <ul className="ph-checks">{script.checks.map((check, i) => (
                      <motion.li key={check} className={i < checked ? "is-done" : ""} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 * i, duration: .3 }}>
                        <CheckSquare size={17} weight={i < checked ? "fill" : "regular"} aria-hidden="true" /><span>{check}</span>
                      </motion.li>
                    ))}</ul>
                    {checksDone && (
                      <motion.div className="ph-approval" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <p>{script.preview.summary}</p>
                        <small>{script.preview.title} · code {script.code}</small>
                        <button type="button" className="ph-action" onClick={() => setSheet("approval")}><SealCheck size={16} aria-hidden="true" />Hand it to the operator</button>
                      </motion.div>
                    )}
                  </>
                )}

                {sheet === "approval" && (
                  <div className="ph-approval">
                    <SealCheck size={30} weight="duotone" aria-hidden="true" />
                    {!checksDone ? (
                      <>
                        <p>Run the checks first. Fskill only prepares a preview; it never changes a file on its own.</p>
                        <button type="button" className="ph-action" onClick={() => setSheet("checks")}><CheckSquare size={16} aria-hidden="true" />Open the checks</button>
                      </>
                    ) : (
                      <>
                        <p>A person applies {script.preview.title} from a separate terminal with its code.</p>
                        <code className="ph-code">APPLY {script.code}</code>
                        {applied < 0 ? (
                          <button type="button" className="ph-action" onClick={() => setApplied(0)}><LockSimple size={16} aria-hidden="true" />Apply as the operator</button>
                        ) : (
                          <ol className="ph-steps">
                            {applySteps.map((step, i) => <li key={step} className={i < applied ? "is-done" : ""}><CheckSquare size={15} weight={i < applied ? "fill" : "regular"} aria-hidden="true" />{step}</li>)}
                          </ol>
                        )}
                        <small>{applied >= applySteps.length ? `${script.balance.after} · receipt saved.` : "Nothing is applied without the code."}</small>
                      </>
                    )}
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
