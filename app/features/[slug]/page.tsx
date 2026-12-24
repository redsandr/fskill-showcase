import Link from "../../link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Footer, Header } from "../../chrome";
import { featurePages } from "../feature-data";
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
    <>
      <Header />
      <main className="feature">
        <Link className="link" href="/#stories">All examples</Link>
        <h1>{feature.title}</h1>
        <p className="intro">{feature.summary}</p>
        <ol className="use-steps">
          {feature.steps.map((step) => <li key={step}><h2>{step}</h2></li>)}
        </ol>
        <div className="feature-notes">
          <p>{feature.context}</p>
          <p>{feature.review}</p>
        </div>
        <div className="actions">
          <Link className="button" href="/#demos">Try the demo</Link>
          {next && <Link className="button button-quiet" href={`/features/${next[0]}/`}>Next: {next[1].title}</Link>}
        </div>
      </main>
      <Footer />
    </>
  );
}
