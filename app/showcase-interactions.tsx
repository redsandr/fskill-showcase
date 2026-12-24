"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const spotlightTargets = [
  ".conversation", ".story-demo", ".trace-record", ".review-map",
  ".install-picker", ".feature-review", ".feature-review-grid article",
].join(",");

export function ShowcaseInteractions() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scroll: Lenis | undefined;

    function configureScroll() {
      scroll?.destroy();
      scroll = undefined;
      if (reduced.matches) return;
      scroll = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.14,
        stopInertiaOnNavigate: true,
        prevent: (node) => node.matches("pre, textarea, [data-native-scroll]"),
      });
    }

    configureScroll();
    reduced.addEventListener("change", configureScroll);
    return () => {
      reduced.removeEventListener("change", configureScroll);
      scroll?.destroy();
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    let current: HTMLElement | null = null;
    let point: { x: number; y: number } | undefined;

    function clear() {
      current?.removeAttribute("data-spotlight");
      current = null;
    }

    function update() {
      frame = 0;
      if (!current || !point) return;
      const bounds = current.getBoundingClientRect();
      current.style.setProperty("--spot-x", (point.x - bounds.left) + "px");
      current.style.setProperty("--spot-y", (point.y - bounds.top) + "px");
      current.setAttribute("data-spotlight", "");
    }

    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const target = event.target.closest(spotlightTargets);
      const panel = target instanceof HTMLElement ? target : null;
      if (panel !== current) {
        clear();
        current = panel;
      }
      if (!current) return;
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) clear();
    }

    document.addEventListener("pointermove", follow, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", clear);
    return () => {
      document.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", clear);
      if (frame) cancelAnimationFrame(frame);
      clear();
    };
  }, []);

  return null;
}
