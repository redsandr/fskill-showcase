"use client";

import { useScroll, useSpring } from "motion/react";
import * as motion from "motion/react-m";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scale = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div className="scroll-progress" aria-hidden="true" style={{ scaleX: scale }} />;
}
