import { SiteHeader } from "../../site-header";
import { InstallLink } from "../../install-link";
import { BrandLink, MotionText } from "../../motion-presentation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { featurePages } from "../feature-data";
import { FeatureSteps } from "./feature-steps";
import type { Metadata } from "next";
import { featureMetadata } from "./metadata";

export function generateStaticParams() {
  return Object.keys(featurePages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  return featureMetadata(slug);
}

export default async function FeaturePage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const feature = featurePages[slug];
  if (!feature) notFound();
  const entries = Object.entries(featurePages);
  const next = entries[(entries.findIndex(([key]) => key === slug) + 1) % entries.length];

  return (
    <main className="feature-page ft-page">
      <SiteHeader>
        <nav className="floating-nav feature-nav" aria-label="Feature navigation">
          <BrandLink href="/" />
          <div className="feature-nav-links"><Link href="/#demos">Finance workflows</Link><Link href="/#install">Install</Link></div>
          <a className="nav-repository" href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a>
          <InstallLink className="nav-install" href="/#install">Install</InstallLink>
        </nav>
      </SiteHeader>

      <section className="ft-hero">
        <div className="ft-glow" aria-hidden="true" />
        <Link className="ft-back" href="/#stories">All finance workflows</Link>
        <MotionText as="h1" mode="words" className="ft-title">{feature.title}</MotionText>
        <MotionText as="p" mode="wipe" delay={.15} className="ft-summary">{feature.summary}</MotionText>
      </section>

      <section className="ft-steps" aria-label="How the review works">
        <FeatureSteps steps={feature.steps} />
      </section>

      <section className="ft-panels" aria-label="Finance review example">
        <article className="ft-panel ft-panel-question">
          <span className="ft-panel-kicker">The finance question</span>
          <MotionText as="p" mode="soft" className="ft-panel-text">{feature.context}</MotionText>
        </article>
        <article className="ft-panel ft-panel-review">
          <span className="ft-panel-kicker">The review</span>
          <MotionText as="p" mode="soft" delay={.08} className="ft-panel-text">{feature.review}</MotionText>
        </article>
      </section>

      <nav className="ft-journey" aria-label="Continue exploring">
        <Link className="ft-journey-card ft-journey-demo" href="/#demos">
          <span>Back to the interactive demo</span>
          <strong>Try Fskill in action</strong>
        </Link>
        {next && (
          <Link className="ft-journey-card ft-journey-next" href={"/features/" + next[0]}>
            <span>Next review</span>
            <strong>{next[1].title}</strong>
          </Link>
        )}
      </nav>

      <section className="ft-cta">
        <MotionText as="h2" mode="words">Try Fskill with your agent.</MotionText>
        <MotionText as="p" mode="glide" delay={.1}>Choose how to install, then ask a finance question in your own words.</MotionText>
        <InstallLink className="ft-cta-button" href="/#install">Choose how to install</InstallLink>
      </section>

      <footer className="site-footer feature-footer">
        <Link className="wordmark footer-wordmark" href="/">fskill</Link>
        <div className="footer-links"><Link href="/#demos">Finance workflows</Link><Link href="/#install">Install</Link><a href="https://github.com/redsandr/fskill" target="_blank" rel="noreferrer">GitHub</a></div>
        <span className="footer-note">A finance workflow skill for AI agents.</span>
        <div className="footer-mega" aria-hidden="true">fskill</div>
      </footer>
    </main>
  );
}
