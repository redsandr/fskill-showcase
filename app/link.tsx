import type { AnchorHTMLAttributes } from "react";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// A plain link for this static site: no prefetching or client routing to download, and it adds the GitHub Pages path.
export default function Link({ href = "", ...rest }: Readonly<AnchorHTMLAttributes<HTMLAnchorElement>>) {
  return <a href={href.startsWith("/") ? base + href : href} {...rest} />;
}
