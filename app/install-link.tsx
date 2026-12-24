"use client";

import * as motion from "motion/react-m";
import { useReducedMotion } from "./use-reduced-motion";
import { useState } from "react";
import type { ReactNode } from "react";
import { withBase } from "./link";

export function InstallLink({ href, className, children }: Readonly<{
  href: string;
  className: string;
  children: ReactNode;
}>) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = hovered || focused;

  return (
    <motion.a
      className={className + " install-motion"}
      href={withBase(href)}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={(event) => setFocused(event.currentTarget.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 450, damping: 30 }}
    >
      <motion.span
        aria-hidden="true"
        className="install-motion-fill"
        initial={false}
        animate={{ clipPath: active ? "ellipse(85% 130% at 50% 100%)" : "ellipse(0% 0% at 50% 100%)" }}
        transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
      />
      <span className="install-motion-label">{children}</span>
    </motion.a>
  );
}