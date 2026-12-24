"use client";

import { useEffect, useState } from "react";
import { bakedRelease, fetchLatestRelease } from "./latest-release";

// Starts from the release saved at build time, then checks GitHub once so a new release shows without a rebuild.
export function Latest() {
  const [release, setRelease] = useState(bakedRelease);
  useEffect(() => {
    const controller = new AbortController();
    fetchLatestRelease(controller.signal).then((latest) => latest && setRelease(latest));
    return () => controller.abort();
  }, []);
  return (
    <a className="latest" href={release.url} target="_blank" rel="noreferrer">
      <b>New in {release.version}</b><span>{release.headline}</span>
    </a>
  );
}
