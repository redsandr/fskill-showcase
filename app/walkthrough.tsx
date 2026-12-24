"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "./link";

const base = withBase("/demo/how-to-use");
const alt = "How to use fskill in four steps: what you can ask, the install command, a question in plain words with two Excel files, and the answer with its rows and a tested fix.";

// The animation downloads only when it comes into view, and never on its own for visitors who prefer less motion.
export function Walkthrough() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlaying(true);
      observer.disconnect();
    }, { threshold: .4 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const kind = playing ? "" : "-poster";
  return (
    <div className="walkthrough" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${base}${kind}-1120.webp`} srcSet={`${base}${kind}-720.webp 720w, ${base}${kind}-1120.webp 1120w`} sizes="(max-width: 1120px) 92vw, 1040px" width={1120} height={630} alt={alt} loading="lazy" decoding="async" />
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Stop" : "Play"}</button>
    </div>
  );
}
