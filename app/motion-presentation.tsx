"use client";

import Link from "./link";
import { useScroll, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { useReducedMotion } from "./use-reduced-motion";
import type { ReactNode } from "react";

type TextMode = "words" | "wipe" | "glide" | "soft";
type Tag = "h1" | "h2" | "h3" | "p" | "span";

const ease = [0.16, 1, 0.3, 1] as const;
const elements = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p, span: motion.span };

export function MotionText({ as = "span", mode = "wipe", id, className, delay = 0, children }: Readonly<{
  as?: Tag;
  mode?: TextMode;
  id?: string;
  className?: string;
  delay?: number;
  children: string;
}>) {
  const reduced = useReducedMotion();
  const Element = elements[as];
  const reveal = mode === "wipe"
    ? { clipPath: ["inset(0 0 100% 0)", "inset(0 0 -12% 0)"], y: [8, 0] }
    : mode === "glide" ? { x: [-15, 0], opacity: [.45, 1] } : { y: [6, 0], opacity: [.45, 1] };

  if (mode === "words") {
    const words = children.split(" ");
    return (
      <Element id={id} className={className} initial={false} whileInView={reduced ? undefined : "reveal"} viewport={{ once: true, amount: 0.25 }}>
        {words.map((word, index) => (
          <span key={index}>
            <span className="motion-word-mask"><motion.span className="motion-word" variants={{ reveal: { y: ["108%", "0%"], opacity: [0, 1] } }} transition={{ duration: .53, delay: delay + index * Math.min(.065, .34 / words.length), ease }}>{word}</motion.span></span>
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </Element>
    );
  }

  return (
    <Element id={id} className={className} initial={false}
      whileInView={reduced ? undefined : reveal}
      viewport={{ once: true, amount: 0.25 }} transition={{ duration: .56, delay, ease }}>
      {children}
    </Element>
  );
}

export function BrandLink({ href }: Readonly<{ href: string }>) {
  const reduced = useReducedMotion();
  const logo = {
    rest: { y: 0, scale: 1 },
    hover: { y: -2, scale: 1.065 },
    press: { y: 0, scale: .96 },
  };
  return (
    <Link className="wordmark brand-link" href={href} aria-label="Fskill home">
      <motion.span aria-hidden="true" className="brand-mark" initial={false} animate="rest" whileHover={reduced ? undefined : "hover"} whileTap={reduced ? undefined : "press"}>
        {Array.from("fskill").map((letter, index) => (
          <motion.span key={index} variants={logo} transition={{ type: "spring", stiffness: 520, damping: 28, delay: reduced ? 0 : index * .018 }}>{letter}</motion.span>
        ))}
      </motion.span>
    </Link>
  );
}

export function HeroAtmosphere() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 150]);
  const opacity = useTransform(scrollY, [0, 650, 900], [.68, .43, 0]);
  return <motion.div className="hero-atmosphere" aria-hidden="true" style={reduced ? { y: 0, opacity: .68 } : { y, opacity }} />;
}

export function WorkflowList({ children }: Readonly<{ children: ReactNode }>) {
  const reduced = useReducedMotion();
  return <motion.ul className="motion-workflow-list" initial={false} whileInView={reduced ? undefined : "show"} viewport={{ once: true, amount: .15 }}>{children}</motion.ul>;
}

export function WorkflowListItem({ children, index }: Readonly<{ children: ReactNode; index: number }>) {
  return <motion.li variants={{ show: { x: [-12, 0], opacity: [.5, 1] } }} transition={{ duration: .38, delay: index * .065, ease }}>{children}</motion.li>;
}
