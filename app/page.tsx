import Link from "./link";
import { Demo } from "./demo";
import { Install } from "./install";
import { Latest } from "./latest";
import { Walkthrough } from "./walkthrough";
import { Footer, Header } from "./chrome";
import installAgents from "./install-agents.json";

const repo = "https://github.com/redsandr/fskill";
const doc = (path: string) => `${repo}/blob/main/${path}`;

function Out({ href, children }: Readonly<{ href: string; children: React.ReactNode }>) {
  return <a className="link" href={href} target="_blank" rel="noreferrer">{children}</a>;
}

const situations = [
  { say: "The bank and the books don't match, and today is closing day.", get: "The rows behind the difference, and a fix tested on a copy.", href: "#demos", label: "Try it" },
  { say: "Petty cash is short. Nobody knows which receipt.", get: "The receipt that never reached the ledger, with its row number.", href: "/features/missing-transaction/", label: "See the example" },
  { say: "I think this sale went in twice.", get: "Both entries side by side, and a reversal you can check first.", href: "/features/duplicate-sale/", label: "See the example" },
  { say: "Month-end is here. What is still open?", get: "A task list from your own files. You edit it, then approve it.", href: "/features/month-end-close/", label: "See the example" },
  { say: "We built a new Excel file. Can the team switch to it?", get: "Old and new compared by branch and month, with every gap explained.", href: "/features/workbook-migration/", label: "See the example" },
  { say: "The boss wants this report in an hour. Is it right?", get: "What holds up, what doesn't, and what nobody can prove yet.", href: "/features/verification/", label: "See the example" },
] as const;

const useSteps = [
  { title: "Add it to your AI agent", line: "Once. It takes one pasted message or one command." },
  { title: "Ask in your own words", line: "Give it copies of your Excel or CSV files and say what bothers you." },
  { title: "Check the rows, then decide", line: "You get the answer, the rows behind it, a tested fix and a sheet for your reviewer." },
] as const;

const chatRows = [
  { topic: "Tested the fix before showing it", chat: "0 of 5", fskill: "5 of 5" },
  { topic: "Left an evidence sheet that passed its check", chat: "0 of 12", fskill: "12 of 12" },
  { topic: "Suggested editing an entry already posted", chat: "2 cases", fskill: "None" },
  { topic: "Put names and salaries in a group chat summary", chat: "2 of 2", fskill: "None, totals only" },
  { topic: "Average time per case", chat: "50 seconds", fskill: "113 seconds" },
  { topic: "AI usage per case", chat: "80,000 tokens", fskill: "99,000 tokens" },
] as const;

const answers = [
  {
    q: "How accurate is it?",
    a: "In 69 test runs over four made-up cases, it found all 216 planted facts and reported no false ones. In 8 of those runs it broke one of our rules, such as leaving out the approval request. The author wrote the cases and graded them, so treat this as a good sign, not a guarantee.",
    link: ["All test results, misses included", doc("evals/RESULTS.md")],
  },
  {
    q: "Has it been used on real work?",
    a: "Yes, on one real accounting workbook with dozens of tabs. It was compared with its reference cell by cell, then ran more than a thousand reports in a row without error. No outside accountant has scored fskill on live work yet, and we have not measured how much time it saves you.",
    link: ["Built from real work", `${repo}#built-from-real-work`],
  },
  {
    q: "Can it change my books?",
    a: "It works on copies and shows a preview first. A person applies the change, from a separate terminal, by confirming a code. A backup is saved before anything is written.",
    link: ["How a fix is applied", doc("docs/production.md")],
  },
  {
    q: "Where does my data go?",
    a: "The checks run on your computer. Whatever your AI agent reads still goes to its provider, the same as in any AI chat. Payroll summaries show totals, not names.",
    link: ["Security notes", doc("SECURITY.md")],
  },
  {
    q: "What does it cost?",
    a: "fskill is free and open source. You pay for your own AI plan, and fskill uses more of it than a plain chat: about 23% more in our 12-case test. In our latest nine cases, one job came to about $0.32 at API prices on Claude Haiku. Larger models cost more.",
    link: ["Cost details", doc("docs/evidence-and-cost.md")],
  },
  {
    q: "What can't it do?",
    a: "It doesn't file taxes or give investment advice. If a transaction may involve tax, it says so and sends you to your consultant. Files with macros or outside links still need a look in Excel.",
    link: ["When to use fskill", `${repo}#when-to-use-fskill`],
  },
] as const;

const tools = [
  { name: "Claude for Excel", good: "Questions about the workbook you have open, formulas and models.", add: "Checks across several files, such as a ledger against a bank statement." },
  { name: "Copilot in Excel", good: "Building formulas, tables, charts and PivotTables.", add: "Checks that the numbers in them are right, with the source row for each." },
  { name: "Finance & Accounting plugin", good: "Journals, reconciliations, statements and control testing.", add: "Finds and proves the problem before the paperwork is written." },
  { name: "Power Query", good: "Cleaning and combining the same exports every month.", add: "Checks the clean result against the ledger." },
] as const;

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="hero">
          <h1>Every Number Traceable</h1>
          <p>The bank says one number. Your books say another. Give both files to your AI agent, ask why, and fskill shows the exact rows behind the difference.</p>
          <div className="actions">
            <a className="button" href="#demos">Try the demo</a>
            <a className="button button-quiet" href="#install">Install, it&apos;s free</a>
          </div>
        </section>

        <section className="band" id="demos" aria-labelledby="demos-title">
          <h2 id="demos-title">Pick a question. See the answer.</h2>
          <Demo />
        </section>

        <section id="stories" aria-labelledby="stories-title">
          <h2 id="stories-title">Sound familiar?</h2>
          <ul className="situations">
            {situations.map((item) => (
              <li key={item.say}>
                <h3>“{item.say}”</h3>
                <p>{item.get}</p>
                <Link className="link" href={item.href} aria-label={`${item.label}: ${item.say}`}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="workflow" aria-labelledby="workflow-title">
          <h2 id="workflow-title">How to use it</h2>
          <ol className="use-steps">
            {useSteps.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.line}</p></li>)}
          </ol>
          <Walkthrough />
        </section>

        <section id="difference" aria-labelledby="difference-title">
          <h2 id="difference-title">Why not just upload the Excel to a chat?</h2>
          <p className="intro">A good chat often spots the problem too: 90% of the planted causes, against 95% with fskill. The difference is what you can show your reviewer afterwards. It takes longer and uses more AI.</p>
          <div className="compare">
            <table>
              <thead><tr><th scope="col">Same 12 test cases</th><th scope="col">Plain AI chat</th><th scope="col">With fskill</th></tr></thead>
              <tbody>
                {chatRows.map((row) => <tr key={row.topic}><th scope="row">{row.topic}</th><td>{row.chat}</td><td>{row.fskill}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="note">Claude Haiku, one run per case, made-up data, graded by the author, before version 2.0. <Out href={doc("docs/evidence-and-cost.md")}>See the full test</Out></p>
        </section>

        <section id="reliability" aria-labelledby="reliability-title">
          <h2 id="reliability-title">Can you trust it?</h2>
          <div className="answers">
            {answers.map((item, i) => (
              <details key={item.q} open={i === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
                <Out href={item.link[1]}>{item.link[0]}</Out>
              </details>
            ))}
          </div>
        </section>

        <section id="alternatives" aria-labelledby="alternatives-title">
          <h2 id="alternatives-title">Keep the tools you have</h2>
          <div className="compare compare-text">
            <table>
              <thead><tr><th scope="col">Tool</th><th scope="col">Good at</th><th scope="col">What fskill adds</th></tr></thead>
              <tbody>
                {tools.map((tool) => <tr key={tool.name}><th scope="row">{tool.name}</th><td>{tool.good}</td><td>{tool.add}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="note">Based on each tool&apos;s own documentation, December 2026. <Out href={doc("docs/alternatives.md")}>More on each tool</Out></p>
        </section>

        <section className="install" id="install" aria-labelledby="install-title">
          <div>
            <h2 id="install-title">Add it to your agent</h2>
            <p>Free and open source, MIT licence. Installs into {installAgents.length} AI agents, plus ChatGPT and the Claude apps.</p>
            <p>After installing, restart the agent, give it copies of a ledger and a bank statement, and ask:</p>
            <p className="first-ask">Use fskill to reconcile these. Where do they differ?</p>
            <Out href={doc("docs/installation.md")}>Installation guide for every app</Out>
          </div>
          <Install />
        </section>
        <Latest />
      </main>
      <Footer />
    </>
  );
}
