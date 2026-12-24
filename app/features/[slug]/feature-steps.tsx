"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useReducedMotion } from "../../use-reduced-motion";
import { useState } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { MagnifyingGlass, Scales, Eye } from "@phosphor-icons/react";

const icons: readonly PhosphorIcon[] = [MagnifyingGlass, Scales, Eye];

export function FeatureSteps({ steps }: Readonly<{ steps: readonly [string, string, string] }>) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const Icon = icons[active];

  return (
    <div className="ft-steps-grid">
      <ol className="ft-step-list" aria-label="Review steps">
        {steps.map((step, index) => {
          const StepIcon = icons[index];
          const selected = index === active;
          return (
            <li key={step}>
              <motion.button
                type="button"
                className={selected ? "ft-step is-selected" : "ft-step"}
                aria-pressed={selected}
                onClick={() => setActive(index)}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={reduced ? { opacity: 1, y: 0 } : undefined}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .5 }}
                transition={reduced ? { duration: 0 } : { duration: .55, delay: index * .09, ease: [0.16, 1, 0.3, 1] }}
                whileHover={reduced ? undefined : { y: -3 }}
                whileTap={reduced ? undefined : { scale: .98 }}
              >
                {selected && <motion.span layoutId={reduced ? undefined : "ft-step-halo"} className="ft-step-halo" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="ft-step-icon"><StepIcon size={22} weight={selected ? "fill" : "regular"} aria-hidden="true" /></span>
                <span className="ft-step-text"><small>Step {index + 1}</small>{step}</span>
              </motion.button>
            </li>
          );
        })}
      </ol>
      <div className="ft-step-stage" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            className="ft-step-stage-inner"
            initial={reduced ? false : { opacity: 0, scale: .96, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, scale: 1.02, filter: "blur(6px)" }}
            transition={{ duration: reduced ? 0 : .4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Icon size={56} weight="duotone" aria-hidden="true" />
            <strong>{steps[active]}</strong>
            <div className="ft-step-meter" aria-hidden="true"><motion.span key={active} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduced ? 0 : 1.2, ease: "linear" }} /></div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
