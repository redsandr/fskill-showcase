"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { ArrowCounterClockwise, CaretRight, CheckSquare, Copy, FileText, PaperPlaneRight, Receipt, SealCheck, Table, X } from "@phosphor-icons/react";

type Script = Readonly<{
  title: string;
  icon: PhosphorIcon;
  user: string;
  reply: string;
  evidenceTitle: string;
  evidence: readonly (readonly [string, string])[];
  checks: readonly string[];
  approval: string;
}>;

const scripts: readonly Script[] = [
  {
    title: "Workbook comparison",
    icon: Table,
    user: "Do the workbooks match?",
    reply: "5 of 6 totals match. The February total for South Branch is Rp4,330,500 lower in the new workbook.",
    evidenceTitle: "South Branch · February",
    evidence: [["Date", "14 February"], ["Entry", "Sale"], ["Amount", "Rp4,330,500"]],
    checks: ["Look for the sale missing from the new workbook", "Check the source transaction", "Preview the corrected totals"],
    approval: "Switch approved only after you review the corrected totals.",
  },
  {
    title: "Petty cash review",
    icon: Receipt,
    user: "Is anything missing from the ledger?",
    reply: "Receipt KK-017 for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry.",
    evidenceTitle: "Cash log · row 18",
    evidence: [["Receipt", "KK-017"], ["Description", "Water jugs and gas"], ["Amount", "Rp250,000"]],
    checks: ["Find the receipt in the cash log", "Search the ledger for a matching entry", "Preview the journal"],
    approval: "The journal is only a proposal until you approve it.",
  },
  {
    title: "Duplicate sale",
    icon: Copy,
    user: "Was this sale recorded twice?",
    reply: "Journals JU-0302 and JU-0303 both record the same Rp5,760,000 sale. Review the source entries before reversing either journal.",
    evidenceTitle: "Matching journals",
    evidence: [["JU-0302", "Rp5,760,000"], ["JU-0303", "Rp5,760,000"], ["Same date and branch", "Yes"]],
    checks: ["Compare both journal entries", "Preview the reversal", "Wait for your approval"],
    approval: "No reversal is applied until you approve the preview.",
  },
];

type Sheet = "evidence" | "checks" | "approval" | null;

const sheetTitle: Readonly<Record<Exclude<Sheet, null>, string>> = { evidence: "Source rows", checks: "Checks", approval: "Approval" };

export function MobileDemo() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [draft, setDraft] = useState("");
  const script = scripts[index];
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "center center"] });
  const deviceRotate = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const deviceScale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const deviceLift = useTransform(scrollYProgress, [0, 1], [70, 0]);

  useEffect(() => {
    setRevealed(0);
    const delays = reduced ? [0, 0, 0, 0] : [350, 1200, 2100, 2700];
    const timers = delays.map((delay, step) => window.setTimeout(() => setRevealed(step + 1), delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [index, reduced]);

  function switchTo(next: number) {
    setSheet(null);
    setIndex(next);
  }

  const chips: { id: Exclude<Sheet, null>; label: string; icon: PhosphorIcon }[] = [
    { id: "evidence", label: "Evidence", icon: FileText },
    { id: "checks", label: "Checks", icon: CheckSquare },
    { id: "approval", label: "Approval", icon: SealCheck },
  ];

  return (
    <div className="ph-stage" ref={stageRef} aria-label="Fskill demo, phone layout">
      <span className="ph-halo" aria-hidden="true" />
      <motion.div className="ph-device" style={reduced ? { rotateX: 0, scale: 1, y: 0 } : { rotateX: deviceRotate, scale: deviceScale, y: deviceLift }}>
        <div className="ph-screen">
          <div className="ph-statusbar" aria-hidden="true"><span>9:41</span><span className="ph-island" /><span className="ph-status-dots"><i /><i /><i /></span></div>

          <header className="ph-appbar">
            <div className="ph-brand"><span className="ph-brand-mark" aria-hidden="true">f</span><div><strong>fskill</strong><small>Finance review</small></div></div>
            <button type="button" className="ph-icon-btn" aria-label="Restart the demo" onClick={() => { setSheet(null); setRevealed(0); setIndex(index); }}><ArrowCounterClockwise size={17} aria-hidden="true" /></button>
          </header>

          <div className="ph-tabs" role="tablist" aria-label="Example reviews">
            {scripts.map((item, i) => {
              const ItemIcon = item.icon;
              const selected = i === index;
              return (
                <button key={item.title} type="button" role="tab" aria-selected={selected} className={selected ? "ph-tab is-selected" : "ph-tab"} onClick={() => switchTo(i)}>
                  {selected && <motion.span layoutId={reduced ? undefined : "ph-tab-bg"} className="ph-tab-bg" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <ItemIcon size={15} aria-hidden="true" /><span>{item.title}</span>
                </button>
              );
            })}
          </div>

          <div className="ph-thread" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={index} className="ph-stack" initial={reduced ? false : { opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: .34, ease: [0.16, 1, 0.3, 1] }}>
                <div className="ph-thread-head"><span>Today</span><span className="ph-live"><i aria-hidden="true" />Read only</span></div>
                {revealed >= 1 && (
                  <motion.p className="ph-bubble ph-bubble-user" initial={reduced ? false : { opacity: 0, y: 10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 360, damping: 30 }}>{script.user}</motion.p>
                )}
                {revealed === 1 && <div className="ph-typing" aria-label="Fskill is reviewing"><i /><i /><i /></div>}
                {revealed >= 2 && (
                  <motion.div className="ph-bubble ph-bubble-agent" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 340, damping: 30 }}>
                    <span className="ph-agent-name">Fskill</span>
                    <p>{script.reply}</p>
                  </motion.div>
                )}
                {revealed >= 3 && (
                  <motion.button type="button" className="ph-source" initial={reduced ? false : { opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 26 }} onClick={() => setSheet("evidence")}>
                    <span className="ph-source-icon"><FileText size={18} aria-hidden="true" /></span>
                    <span className="ph-source-text"><strong>{script.evidenceTitle}</strong><small>Open the source rows</small></span>
                    <CaretRight size={16} weight="bold" className="ph-source-go" aria-hidden="true" />
                  </motion.button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="ph-chips" role="group" aria-label="Review panels">
            {chips.map((chip) => {
              const ChipIcon = chip.icon;
              return (
                <button key={chip.id} type="button" className="ph-chip" disabled={revealed < 3} aria-pressed={sheet === chip.id} onClick={() => setSheet(chip.id)}>
                  <ChipIcon size={17} aria-hidden="true" /><span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <form className="ph-composer" onSubmit={(event) => { event.preventDefault(); setDraft(""); setRevealed(0); setSheet(null); }}>
            <label className="ph-field"><span className="sr-only">Message to Fskill</span><input value={draft} placeholder="Ask about these files" onChange={(event) => setDraft(event.target.value)} /></label>
            <button type="submit" className="ph-send" aria-label="Replay the review"><PaperPlaneRight size={17} aria-hidden="true" /></button>
          </form>
          <div className="ph-home" aria-hidden="true" />

          <AnimatePresence>
            {sheet && <motion.div key="backdrop" className="ph-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(null)} />}
            {sheet && (
              <motion.section key={sheet} className="ph-sheet" role="dialog" aria-modal="true" aria-label={sheetTitle[sheet]} initial={reduced ? false : { y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 36 }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: .6 }} onDragEnd={(_, info) => { if (info.offset.y > 90) setSheet(null); }}>
                <span className="ph-grab" aria-hidden="true" />
                <div className="ph-sheet-head"><strong>{sheet === "evidence" ? script.evidenceTitle : sheetTitle[sheet]}</strong><button type="button" className="ph-icon-btn" aria-label="Close" onClick={() => setSheet(null)}><X size={16} aria-hidden="true" /></button></div>
                {sheet === "evidence" && (
                  <dl className="ph-rows">{script.evidence.map(([key, value], i) => (
                    <motion.div key={key} initial={reduced ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .08 * i, duration: .3 }}><dt>{key}</dt><dd>{value}</dd></motion.div>
                  ))}</dl>
                )}
                {sheet === "checks" && (
                  <ul className="ph-checks">{script.checks.map((check, i) => (
                    <motion.li key={check} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 * i, duration: .3 }}><CheckSquare size={17} aria-hidden="true" /><span>{check}</span></motion.li>
                  ))}</ul>
                )}
                {sheet === "approval" && (
                  <div className="ph-approval"><SealCheck size={30} weight="duotone" aria-hidden="true" /><p>{script.approval}</p><small>Nothing is applied without your approval.</small></div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
