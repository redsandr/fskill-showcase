"use client";

import { useState } from "react";
import { questions, type DemoFile } from "./demo-data";

const rp = (value: number) => `${value < 0 ? "−" : ""}Rp${Math.abs(value).toLocaleString("en-US")}`;
const steps = ["Your files", "The answer", "The fix"] as const;

function FileTable({ file, found }: Readonly<{ file: DemoFile; found: boolean }>) {
  return (
    <div className="sheet">
      <table>
        <caption>{file.name}</caption>
        <thead>
          <tr><th scope="col">Row</th><th scope="col">Date</th><th scope="col">Entry</th><th scope="col">Amount</th></tr>
        </thead>
        <tbody>
          {file.rows.map((row) => (
            <tr key={row.row} className={found && row.marked ? "is-found" : undefined}>
              <td>{row.row}</td><td>{row.date}</td><td>{row.text}</td><td>{rp(row.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row" colSpan={3}>{file.totalLabel}</th><td>{rp(file.total)}</td></tr>
        </tfoot>
      </table>
    </div>
  );
}

export function Demo() {
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const item = questions[index];
  const gap = Math.abs(item.files[0].total - item.files[1].total);

  function ask(next: number) {
    setIndex(next);
    setStep(0);
  }

  return (
    <div className="demo">
      <div className="demo-questions" role="group" aria-label="Pick a question">
        {questions.map((option, i) => (
          <button key={option.id} type="button" aria-pressed={i === index} onClick={() => ask(i)}>{option.question}</button>
        ))}
      </div>

      <div className="demo-window">
        <ol className="demo-steps" aria-label="Demo steps">
          {steps.map((label, i) => (
            <li key={label}>
              <button type="button" aria-current={i === step ? "step" : undefined} data-done={i < step || undefined} onClick={() => setStep(i)}>
                <span>{i + 1}</span>{label}
              </button>
            </li>
          ))}
        </ol>

        <div className="demo-files">
          {item.files.map((file) => <FileTable key={file.name} file={file} found={step > 0} />)}
        </div>

        <div className="demo-reply" aria-live="polite">
          {step === 0 && (
            <div key="files" className="demo-pane">
              <p className="demo-lead">These two files are <strong>{rp(gap)}</strong> apart. Can you spot why?</p>
              <button type="button" className="button button-light" onClick={() => setStep(1)}>Ask fskill</button>
            </div>
          )}
          {step === 1 && (
            <div key="answer" className="demo-pane">
              <p className="demo-lead">{item.answer}</p>
              <ul className="causes">
                {item.causes.map((cause) => (
                  <li key={cause.where}><b>{cause.where}</b><span>{cause.what}</span><strong>{rp(cause.amount)}</strong></li>
                ))}
              </ul>
              <button type="button" className="button button-light" onClick={() => setStep(2)}>Test the fix</button>
            </div>
          )}
          {step === 2 && (
            <div key="fix" className="demo-pane">
              <p className="demo-lead">Tested on a copy. The difference goes from <strong>{rp(gap)}</strong> to <strong className="ok">Rp0</strong>.</p>
              <ul className="ticks">
                {item.fix.map((line) => <li key={line}>{line}</li>)}
                <li>Your original files have not changed. You decide what happens next.</li>
              </ul>
              <div className="demo-next">
                <a className="button button-light" href="#install">Install fskill for free</a>
                <button type="button" className="button demo-quiet" onClick={() => ask((index + 1) % questions.length)}>Try another question</button>
                <a className="button demo-quiet" href="#review">Watch a full review</a>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="note">Made-up numbers, and only a few rows of each file. This page does not read your files.</p>
    </div>
  );
}
