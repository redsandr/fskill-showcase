"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

// Keeps every animation but downloads the animation engine after the page itself, so the text shows sooner.
export function MotionEngine({ children }: Readonly<{ children: ReactNode }>) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}
