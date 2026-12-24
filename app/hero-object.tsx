"use client";

import { useMotionValue, useSpring, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { useReducedMotion } from "./use-reduced-motion";
import type { PointerEvent as ReactPointerEvent } from "react";

const plates = [0, 1, 2, 3, 4, 5];

export function HeroObject() {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 110, damping: 16, mass: .6 });
  const sy = useSpring(y, { stiffness: 110, damping: 16, mass: .6 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-28, 28]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [16, -16]);

  function onMove(event: ReactPointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width - 0.5);
    y.set((event.clientY - box.top) / box.height - 0.5);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className="hero-object" onPointerMove={reduced ? undefined : onMove} onPointerLeave={onLeave} aria-hidden="true">
      <div className="ho-float">
        <motion.div className="ho-scene" style={reduced ? { rotateX: 0, rotateY: 0 } : { rotateX, rotateY }}>
          {plates.map((index) => (
            <span key={index} className="ho-plate" style={{ transform: `translateZ(${index * 12 - 30}px)`, filter: `brightness(${0.7 + index * 0.08})` }} />
          ))}
          <span className="ho-glyph" />
        </motion.div>
      </div>
      <span className="ho-shadow" />
    </div>
  );
}