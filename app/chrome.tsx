import Link from "./link";

const repo = "https://github.com/redsandr/fskill";

export function Header() {
  return (
    <header className="top">
      <nav aria-label="Main navigation">
        <Link className="wordmark" href="/" aria-label="fskill home">fskill</Link>
        <div className="top-links">
          <Link href="/#demos">Demo</Link>
          <Link href="/#workflow">How to use it</Link>
          <Link href="/#reliability">Can you trust it?</Link>
        </div>
        <a className="top-github" href={repo} target="_blank" rel="noreferrer">GitHub</a>
        <Link className="button button-small" href="/#install">Install</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bottom">
      <Link className="wordmark" href="/" aria-label="fskill home">fskill</Link>
      <p>A free, open-source finance skill for AI agents, by <a href="https://github.com/redsandr" target="_blank" rel="noreferrer">redsandr</a>.</p>
      <div>
        <Link href="/#stories">Examples</Link>
        <Link href="/#alternatives">Other tools</Link>
        <Link href="/#install">Install</Link>
        <a href={repo} target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </footer>
  );
}
