"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { MotionText } from "./motion-presentation";
import { useIsMobile } from "./use-is-mobile";

const DesktopDemo = dynamic(() => import("./desktop-demo").then((module) => module.DesktopDemo), { ssr: false });
const MobileDemo = dynamic(() => import("./mobile-demo").then((module) => module.MobileDemo), { ssr: false });

// The full review is a small app of its own, so it downloads only when the visitor comes near it.
export function FullReview() {
  const mobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: "900px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="try-stage" id="review" aria-labelledby="try-title">
      <div className="try-glow" aria-hidden="true" />
      <div className="try-caption">
        <MotionText as="h2" id="try-title" mode="words">Watch a full review</MotionText>
      </div>
      <div ref={ref} className="full-review">{near && (mobile ? <MobileDemo /> : <DesktopDemo />)}</div>
    </section>
  );
}
