"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export function SiteHeader({ children }: Readonly<{ children: ReactNode }>) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <header className={scrolled ? "site-header is-scrolled" : "site-header"}>{children}</header>;
}