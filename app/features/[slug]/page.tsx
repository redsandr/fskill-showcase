import { SiteHeader } from "../../site-header";
import { InstallLink } from "../../install-link";
import { BrandLink, MotionText } from "../../motion-presentation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { featurePages } from "../feature-data";

export function generateStaticParams() {
  return Object.keys(featurePages).map((slug) => ({ slug }));
}

export default async function FeaturePage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const feature = featurePages[slug];
  if (!feature) notFound();
  const entries = Object.entries(featurePages);
  const next = entries[entries.findIndex(([key]) => key === slug) + 1];

  return (
    <main className="feature-page">
      <SiteHeader>
        <nav className="floating-nav feature-nav" aria-label="Feature navigation">
          <BrandLink href="/" />
          <div className="feature-nav-links"><Link href="/#demos">Finance workflows</Link><Link href="/#install">Install</Link></div>
          <a className="nav-repository" href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a>
          <InstallLink className="nav-install" href="/#install">Install</InstallLink>
        </nav>
      </SiteHeader>
      <section className="feature-hero">
        <Link className="back-link" href="/#stories">All finance workflows</Link>
        <MotionText as="h1" mode="words">{feature.title}</MotionText>
        <MotionText as="p" mode="wipe" delay={.15} className="feature-summary">{feature.summary}</MotionText>

      </section>
      <section className="feature-review" aria-label="Finance review example">
        <div className="feature-review-grid">
          <article><MotionText as="h2" mode="glide">The finance question</MotionText><MotionText as="p" mode="soft" delay={.08}>{feature.context}</MotionText></article>
          <article><MotionText as="h2" mode="wipe">The review</MotionText><MotionText as="p" mode="soft" delay={.12}>{feature.review}</MotionText></article>
        </div>
      </section>
      <nav className="feature-journey" aria-label="Continue exploring"><Link href="/#demos">Try the interactive demo</Link>{next && <Link href={"/features/" + next[0]}><span>Next review</span><strong>{next[1].title}</strong></Link>}</nav>
      <section className="feature-next"><MotionText as="h2" mode="words">Try Fskill with your agent.</MotionText><MotionText as="p" mode="glide" delay={.1}>Choose your agent to see the installation steps.</MotionText><InstallLink className="button button-light" href="/#install">Choose your agent</InstallLink></section>
      <footer className="site-footer feature-footer"><Link className="wordmark footer-wordmark" href="/">fskill</Link><div className="footer-links"><Link href="/#demos">Finance workflows</Link><Link href="/#install">Install</Link><a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a></div><span className="footer-note">A finance workflow skill for AI agents.</span></footer>
    </main>
  );
}
