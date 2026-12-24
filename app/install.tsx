"use client";

import { useState } from "react";

const message = "Install the fskill finance skill for yourself from https://github.com/redsandr/fskill. If Node.js is available, run: npx skills add redsandr/fskill -g -a followed by your own agent id, such as claude-code or codex. Otherwise clone the repository and run: python tools/install.py with this agent's name. Then make sure Python 3.10 or newer and openpyxl are installed, install openpyxl if it is missing, and tell me in one sentence when fskill is ready.";
const command = "npx skills add redsandr/fskill -g";

const ways = [
  { id: "ask", label: "Paste a message", hint: "Easiest" },
  { id: "command", label: "Run one command", hint: "Needs Node.js" },
  { id: "zip", label: "ChatGPT or Claude app", hint: "Upload a zip" },
] as const;

function Copy({ value }: Readonly<{ value: string }>) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
  }
  return (
    <button type="button" className="button" onClick={copy} aria-live="polite">
      {state === "done" ? "Copied" : state === "failed" ? "Select the text to copy it" : "Copy"}
    </button>
  );
}

export function Install() {
  const [way, setWay] = useState<(typeof ways)[number]["id"]>("ask");
  return (
    <div className="install-box">
      <div className="install-ways" role="group" aria-label="How to install">
        {ways.map((item) => (
          <button key={item.id} type="button" aria-pressed={way === item.id} onClick={() => setWay(item.id)}>{item.label}<small>{item.hint}</small></button>
        ))}
      </div>
      {way === "ask" && (
        <div key="ask" className="install-pane">
          <p>Paste this into Claude Code, Codex, Cursor or another agent. It asks before it runs each command.</p>
          <pre>{message}</pre>
          <Copy value={message} />
        </div>
      )}
      {way === "command" && (
        <div key="command" className="install-pane">
          <p>Run this in a terminal and choose your agent. Excel checks also need Python 3.10 or newer and openpyxl.</p>
          <pre>{command}</pre>
          <Copy value={command} />
        </div>
      )}
      {way === "zip" && (
        <div key="zip" className="install-pane">
          <ol>
            <li>Download <code>fskill-&lt;version&gt;.zip</code> from the latest release.</li>
            <li>ChatGPT: open Skills, choose Create, then Upload from your computer.<br />Claude: open Settings, Capabilities, Skills, and upload it.</li>
            <li>Turn on code execution so fskill can check your files.</li>
          </ol>
          <a className="button" href="https://github.com/redsandr/fskill/releases/latest" target="_blank" rel="noreferrer">Open the latest release</a>
        </div>
      )}
    </div>
  );
}
