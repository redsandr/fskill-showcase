"use client";

import * as motion from "motion/react-m";
import { Demo } from "./demo";
import Link from "./link";
import { MotionText } from "./motion-presentation";
import { useReducedMotion } from "./use-reduced-motion";
import { Walkthrough } from "./walkthrough";

// The easy way in: one demo, everyday situations and three steps. The detailed sections follow below on the page.

const ease = [0.16, 1, 0.3, 1] as const;

function Rise({ index = 0, children }: Readonly<{ index?: number; children: React.ReactNode }>) {
  const reduced = useReducedMotion();
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={reduced ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: .3 }}
      transition={reduced ? { duration: 0 } : { duration: .5, delay: index * .06, ease }}
    >
      {children}
    </motion.li>
  );
}

export function EasyDemo() {
  return (
    <section className="easy easy-band" id="demos" aria-labelledby="demos-title">
      <MotionText as="h2" id="demos-title" mode="words">Pick a question. See the answer.</MotionText>
      <Demo />
    </section>
  );
}

const situations = [
  { say: "The bank and the books don't match, and today is closing day.", get: "The rows behind the difference, and a fix tested on a copy.", href: "#demos", label: "Try it" },
  { say: "Petty cash is short. Nobody knows which receipt.", get: "The receipt that never reached the ledger, with its row number.", href: "/features/missing-transaction/", label: "See the example" },
  { say: "I think this sale went in twice.", get: "Both entries side by side, and a reversal you can check first.", href: "/features/duplicate-sale/", label: "See the example" },
  { say: "Month-end is here. What is still open?", get: "A task list from your own files. You edit it, then approve it.", href: "/features/month-end-close/", label: "See the example" },
  { say: "We built a new Excel file. Can the team switch to it?", get: "Old and new compared by branch and month, with every gap explained.", href: "/features/workbook-migration/", label: "See the example" },
  { say: "The boss wants this report in an hour. Is it right?", get: "What holds up, what doesn't, and what nobody can prove yet.", href: "/features/verification/", label: "See the example" },
] as const;

export function Situations() {
  return (
    <section className="easy" id="familiar" aria-labelledby="familiar-title">
      <MotionText as="h2" id="familiar-title" mode="words">Sound familiar?</MotionText>
      <ul className="situations">
        {situations.map((item, index) => (
          <Rise key={item.say} index={index}>
            <h3>“{item.say}”</h3>
            <p>{item.get}</p>
            <Link className="easy-link" href={item.href} aria-label={`${item.label}: ${item.say}`}>{item.label}</Link>
          </Rise>
        ))}
      </ul>
    </section>
  );
}

const steps = [
  { title: "Add it to your AI agent", line: "Once. It takes one pasted message or one command." },
  { title: "Ask in your own words", line: "Give it copies of your Excel or CSV files and say what bothers you." },
  { title: "Check the rows, then decide", line: "You get the answer, the rows behind it, a tested fix and a sheet for your reviewer." },
] as const;

export function HowToUse() {
  return (
    <section className="easy" id="how" aria-labelledby="how-title">
      <MotionText as="h2" id="how-title" mode="words">How to use it</MotionText>
      <ol className="use-steps">
        {steps.map((item, index) => <Rise key={item.title} index={index}><h3>{item.title}</h3><p>{item.line}</p></Rise>)}
      </ol>
      <Walkthrough />
    </section>
  );
}

const details = [
  ["Finance workflows", "#stories"],
  ["The five review steps", "#workflow"],
  ["What you get back", "#outputs"],
  ["By hand or with fskill", "#compare"],
  ["With Excel, Copilot and Power Query", "#alternatives"],
  ["Who it is for", "#teams"],
  ["What's new", "#whats-new"],
] as const;

export function MoreDetail() {
  return (
    <section className="easy" id="more" aria-labelledby="more-title">
      <MotionText as="h2" id="more-title" mode="words">Want to know more?</MotionText>
      <p className="more-lead">You have seen the main points. The rest of the page goes into detail.</p>
      <nav className="more-links" aria-label="Detailed sections">
        {details.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
    </section>
  );
}
