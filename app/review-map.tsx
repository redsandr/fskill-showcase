"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./use-reduced-motion";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { ArrowRight, Eye, MagnifyingGlass, Pause, Play, Scales, SealCheck, Table } from "@phosphor-icons/react";
import Link from "next/link";
import { MotionText } from "./motion-presentation";

type Stage = Readonly<{
  slug: string;
  label: string;
  title: string;
  detail: string;
  icon: PhosphorIcon;
  facts: readonly (readonly [string, string])[];
}>;

const stages: readonly Stage[] = [
  {
    slug: "source-records",
    label: "Source",
    title: "Cash Log · row 18",
    detail: "The receipt is in the cash log, with no matching ledger entry.",
    icon: Table,
    facts: [["File", "Cash log.xlsx"], ["Row", "18"], ["Receipt", "KK-017 · Rp250,000"]],
  },
  {
    slug: "missing-transaction",
    label: "Difference",
    title: "No ledger match",
    detail: "Fskill follows the difference back to the source row and states what could not be matched.",
    icon: MagnifyingGlass,
    facts: [["Ledger", "No entry for KK-017"], ["Status", "Unmatched"]],
  },
  {
    slug: "verification",
    label: "Check",
    title: "Figures compared",
    detail: "The reported amount is compared with its source before the finding is treated as an error.",
    icon: Scales,
    facts: [["Amount", "Rp250,000"], ["Source", "Matches row 18"]],
  },
  {
    slug: "correction-review",
    label: "Preview",
    title: "Proposed journal",
    detail: "The proposal is shown as a preview. The books stay unchanged.",
    icon: Eye,
    facts: [["Journal", "Preview only"], ["Books", "Not changed"]],
  },
  {
    slug: "approval",
    label: "Your review",
    title: "Approval required",
    detail: "A correction waits for an explicit approval after the reviewer has seen the preview.",
    icon: SealCheck,
    facts: [["Decision", "Yours"], ["Status", "Awaiting approval"]],
  },
];

const interval = 4800;

export function FinanceCaseMap() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  // null = the visitor has not chosen; autoplay then follows the motion preference.
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const [progressKey, setProgressKey] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const stage = stages[active];
  const StageIcon = stage.icon;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % stages.length), interval);
    return () => window.clearTimeout(timer);
  }, [active, playing, inView, progressKey]);

  function select(index: number) {
    setActive(index);
    setProgressKey((key) => key + 1);
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      select((active + 1) % stages.length);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      select((active - 1 + stages.length) % stages.length);
    }
  }

  return (
    <section className="review-section" id="workflow" aria-labelledby="case-map-title">
      <div className="review-intro">
        <MotionText as="h2" id="case-map-title" mode="words">Step away from the rows.</MotionText>
        <MotionText as="p" mode="wipe" delay={.14}>Fskill prepares the review. Nothing changes until you approve it.</MotionText>
      </div>

      <div ref={ref} className="review-board" tabIndex={0} role="region" aria-label="Review stages. Use the arrow keys to move between stages." onKeyDown={onKey}>
        <div className="review-track-wrap">
          <span className="review-rail" aria-hidden="true"><motion.span className="review-rail-fill" animate={{ scaleX: (active + 1) / stages.length }} transition={{ duration: reduced ? 0 : .6, ease: [0.16, 1, 0.3, 1] }} /></span>
        <ol className="review-track" aria-label="Stages">
          {stages.map((item, index) => {
            const Icon = item.icon;
            const selected = index === active;
            const done = index < active;
            return (
              <li key={item.slug} className="review-node-item">
                <button type="button" className={`review-node${selected ? " is-selected" : ""}${done ? " is-done" : ""}`} aria-pressed={selected} aria-label={`${item.label}: ${item.title}`} onClick={() => select(index)}>
                  {selected && <motion.span layoutId={reduced ? undefined : "review-node-halo"} className="review-node-halo" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="review-node-icon"><Icon size={22} weight={selected ? "fill" : "regular"} aria-hidden="true" /></span>
                  <span className="review-node-label">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
        </div>

        <div className="review-detail">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={stage.slug}
              className="review-card"
              initial={reduced ? false : { opacity: 0, y: 14, scale: .99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -10, scale: .99 }}
              transition={{ duration: reduced ? 0 : .34, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="review-card-head">
                <span className="review-card-icon"><StageIcon size={24} weight="duotone" aria-hidden="true" /></span>
                <div>
                  <p className="review-card-kicker">{stage.label}</p>
                  <h3>{stage.title}</h3>
                </div>
              </div>
              <p className="review-card-text">{stage.detail}</p>
              <dl className="review-facts">
                {stage.facts.map(([key, value]) => (
                  <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <div className="review-card-foot">
                <Link className="fs-btn" href={"/features/" + stage.slug}>See the review<ArrowRight size={16} aria-hidden="true" /></Link>
                <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setChoice(!playing)} aria-pressed={!playing}>
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {playing ? "Pause" : "Play"}
                </button>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
