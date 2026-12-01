"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/**
 * Hydration-safe version of the preference. The server cannot know it, so the
 * first client render must also say "false"; React re-renders with the real
 * value right after hydration. Reading it during the first render changes the
 * markup and breaks hydration (React error #418).
 */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
