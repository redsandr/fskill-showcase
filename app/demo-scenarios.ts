import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Copy, Receipt, Table } from "@phosphor-icons/react";

export type SheetFile = Readonly<{
  name: string;
  sheet: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  /** Row indexes behind the finding. */
  marked: readonly number[];
  /** Spreadsheet row number of rows[0]. */
  firstRow: number;
  note: string;
}>;

export type TraceStep = Readonly<{ command: string; result: string }>;

export type Scenario = Readonly<{
  title: string;
  icon: PhosphorIcon;
  prompt: string;
  files: readonly SheetFile[];
  trace: readonly TraceStep[];
  /** Finding, split around the clickable reference. */
  finding: readonly [string, string, string];
  /** File index the clickable reference opens. */
  findingFile: number;
  checks: readonly string[];
  balance: Readonly<{ label: string; before: string; after: string }>;
  preview: Readonly<{ title: string; summary: string }>;
  target: string;
  code: string;
}>;

export const scenarios: readonly Scenario[] = [
  {
    title: "Workbook comparison",
    icon: Table,
    prompt: "Do the workbooks match?",
    files: [
      {
        name: "Old workbook.xlsx",
        sheet: "Feb",
        columns: ["Date", "Branch", "Entry", "Amount"],
        rows: [
          ["12 Feb", "South", "Sale", "Rp2,145,000"],
          ["13 Feb", "South", "Sale", "Rp3,870,000"],
          ["14 Feb", "South", "Sale", "Rp4,330,500"],
          ["15 Feb", "South", "Sale", "Rp1,960,000"],
        ],
        marked: [2],
        firstRow: 12,
        note: "Feb!D14 · the 14 February sale for Rp4,330,500 is here.",
      },
      {
        name: "New workbook.xlsx",
        sheet: "Recap",
        columns: ["Branch", "Month", "Total", "Status"],
        rows: [
          ["North", "February", "Rp38,412,000", "match"],
          ["South", "February", "Rp23,575,000", "short"],
          ["East", "February", "Rp19,770,000", "match"],
        ],
        marked: [1],
        firstRow: 4,
        note: "Recap!C5 · South Branch is Rp4,330,500 below the old workbook.",
      },
    ],
    trace: [
      { command: "preflight", result: "2 files fingerprinted · read only" },
      { command: "inventory --brief", result: "Old: 6 sheets · New: 1 recap sheet" },
      { command: "tie --by branch,month", result: "5 of 6 totals match · 1 difference" },
      { command: "find 4330500", result: "Old workbook · Feb!D14 · sale on 14 Feb" },
    ],
    finding: ["5 of 6 totals match. The February total for South Branch is ", "Rp4,330,500", " lower in the new workbook."],
    findingFile: 0,
    checks: ["Look for the sale missing from the new workbook", "Check the source transaction", "Preview the corrected totals"],
    balance: { label: "South Branch · February", before: "Rp4,330,500 short", after: "Rp0 difference" },
    preview: { title: "New workbook.preview.xlsx", summary: "All six totals match in the preview." },
    target: "New workbook.xlsx",
    code: "4B19E7A2",
  },
  {
    title: "Petty cash review",
    icon: Receipt,
    prompt: "Is anything missing from the ledger?",
    files: [
      {
        name: "Cash log.xlsx",
        sheet: "Nov",
        columns: ["Receipt", "Date", "Description", "Amount"],
        rows: [
          ["KK-015", "11 Nov", "Courier", "Rp85,000"],
          ["KK-016", "12 Nov", "Printer paper", "Rp142,000"],
          ["KK-017", "13 Nov", "Water jugs and gas", "Rp250,000"],
          ["KK-018", "14 Nov", "Parking", "Rp30,000"],
        ],
        marked: [2],
        firstRow: 16,
        note: "Nov!A18 · receipt KK-017 for Rp250,000.",
      },
      {
        name: "Ledger.xlsx",
        sheet: "GL",
        columns: ["Journal", "Date", "Memo", "Amount"],
        rows: [
          ["JU-0412", "11 Nov", "Petty cash · KK-015", "Rp85,000"],
          ["JU-0413", "12 Nov", "Petty cash · KK-016", "Rp142,000"],
          ["JU-0414", "14 Nov", "Petty cash · KK-018", "Rp30,000"],
        ],
        marked: [],
        firstRow: 40,
        note: "No entry mentions KK-017 between rows 40 and 42.",
      },
    ],
    trace: [
      { command: "preflight", result: "2 files fingerprinted · read only" },
      { command: "inventory --brief", result: "Cash log: 4 receipts · Ledger: 3 journals" },
      { command: "tie --key receipt", result: "1 receipt without a ledger entry" },
      { command: "find KK-017", result: "Cash log · Nov!A18 · no match in Ledger" },
    ],
    finding: ["Receipt ", "KK-017", " for Rp250,000 is in row 18 of the cash log. I found no matching ledger entry."],
    findingFile: 0,
    checks: ["Find the receipt in the cash log", "Search the ledger for a matching entry", "Preview the journal"],
    balance: { label: "Cash log vs ledger · November", before: "Rp250,000 unrecorded", after: "Rp0 difference" },
    preview: { title: "Ledger.preview.xlsx", summary: "Proposed journal JU-0415 records KK-017. Cash log and ledger agree." },
    target: "Ledger.xlsx",
    code: "9C02F5D8",
  },
  {
    title: "Duplicate sale",
    icon: Copy,
    prompt: "Was this sale recorded twice?",
    files: [
      {
        name: "Sales.xlsx",
        sheet: "Mar",
        columns: ["Invoice", "Date", "Branch", "Amount"],
        rows: [
          ["INV-1181", "4 Mar", "North", "Rp3,215,000"],
          ["INV-1182", "4 Mar", "North", "Rp5,760,000"],
          ["INV-1183", "5 Mar", "East", "Rp2,480,000"],
        ],
        marked: [1],
        firstRow: 21,
        note: "Mar!A22 · one invoice, INV-1182, for Rp5,760,000.",
      },
      {
        name: "Ledger.xlsx",
        sheet: "GL",
        columns: ["Journal", "Date", "Memo", "Amount"],
        rows: [
          ["JU-0301", "4 Mar", "Sale · INV-1181", "Rp3,215,000"],
          ["JU-0302", "4 Mar", "Sale · INV-1182", "Rp5,760,000"],
          ["JU-0303", "4 Mar", "Sale · INV-1182", "Rp5,760,000"],
          ["JU-0304", "5 Mar", "Sale · INV-1183", "Rp2,480,000"],
        ],
        marked: [1, 2],
        firstRow: 30,
        note: "GL!A31 and GL!A32 · both journals cite INV-1182.",
      },
    ],
    trace: [
      { command: "preflight", result: "2 files fingerprinted · read only" },
      { command: "inventory --brief", result: "Sales: 3 invoices · Ledger: 4 journals" },
      { command: "tie --key invoice", result: "Ledger is Rp5,760,000 above sales" },
      { command: "find INV-1182", result: "JU-0302 and JU-0303 · same invoice" },
    ],
    finding: ["Journals ", "JU-0302 and JU-0303", " both record the same Rp5,760,000 sale. Review the source entries before reversing either journal."],
    findingFile: 1,
    checks: ["Compare both journal entries", "Preview the reversal", "Wait for your approval"],
    balance: { label: "Sales vs ledger · March", before: "Rp5,760,000 over", after: "Rp0 difference" },
    preview: { title: "Ledger.preview.xlsx", summary: "JU-0303 is reversed in the preview. Sales and ledger agree." },
    target: "Ledger.xlsx",
    code: "E57A0C31",
  },
];

export const applySteps = [
  "Lock taken on the target workbook",
  "Backup written and verified",
  "Correction applied from the preview",
  "Receipt saved to the run folder",
] as const;
