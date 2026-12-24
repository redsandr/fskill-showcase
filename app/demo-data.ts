// The three questions of the home page demo. All names and amounts are made up.
// Every difference shown on the page is computed from these numbers in demo.tsx.
export type DemoRow = Readonly<{ row: number; date: string; text: string; amount: number; marked?: boolean }>;
export type DemoFile = Readonly<{ name: string; totalLabel: string; total: number; rows: readonly DemoRow[] }>;
export type DemoQuestion = Readonly<{
  id: string;
  question: string;
  files: readonly [DemoFile, DemoFile];
  answer: string;
  causes: readonly Readonly<{ where: string; what: string; amount: number }>[];
  fix: readonly string[];
}>;

export const questions: readonly DemoQuestion[] = [
  {
    id: "bank",
    question: "Why don't the bank and our books match?",
    files: [
      {
        name: "bank-november.xlsx",
        totalLabel: "Closing balance",
        total: 182_345_000,
        rows: [
          { row: 41, date: "27 Nov", text: "Rent received", amount: 1_800_000 },
          { row: 42, date: "28 Nov", text: "Customer transfer", amount: 2_640_000 },
          { row: 43, date: "30 Nov", text: "Bank fee", amount: -15_000, marked: true },
        ],
      },
      {
        name: "ledger.xlsx",
        totalLabel: "Closing balance",
        total: 185_000_000,
        rows: [
          { row: 213, date: "27 Nov", text: "Rent received", amount: 1_800_000 },
          { row: 214, date: "28 Nov", text: "Customer transfer", amount: 2_640_000 },
          { row: 217, date: "28 Nov", text: "Customer transfer", amount: 2_640_000, marked: true },
        ],
      },
    ],
    answer: "Your books are too high. Two entries explain all of it.",
    causes: [
      { where: "Ledger, row 217", what: "The same transfer was recorded twice", amount: 2_640_000 },
      { where: "Bank, row 43", what: "The bank fee was never recorded", amount: 15_000 },
    ],
    fix: ["Undo the second transfer with a new entry", "Record the bank fee"],
  },
  {
    id: "receipt",
    question: "Which petty cash receipt is missing?",
    files: [
      {
        name: "petty-cash.xlsx",
        totalLabel: "Total receipts",
        total: 507_000,
        rows: [
          { row: 16, date: "11 Nov", text: "KK-015 Courier", amount: 85_000 },
          { row: 17, date: "12 Nov", text: "KK-016 Printer paper", amount: 142_000 },
          { row: 18, date: "13 Nov", text: "KK-017 Water and gas", amount: 250_000, marked: true },
          { row: 19, date: "14 Nov", text: "KK-018 Parking", amount: 30_000 },
        ],
      },
      {
        name: "ledger.xlsx",
        totalLabel: "Total recorded",
        total: 257_000,
        rows: [
          { row: 40, date: "11 Nov", text: "KK-015 Courier", amount: 85_000 },
          { row: 41, date: "12 Nov", text: "KK-016 Printer paper", amount: 142_000 },
          { row: 42, date: "14 Nov", text: "KK-018 Parking", amount: 30_000 },
        ],
      },
    ],
    answer: "Receipt KK-017 never reached the ledger.",
    causes: [{ where: "Petty cash, row 18", what: "Water and gas, 13 November", amount: 250_000 }],
    fix: ["Add one entry for receipt KK-017"],
  },
  {
    id: "duplicate",
    question: "Did we record this sale twice?",
    files: [
      {
        name: "sales-may.xlsx",
        totalLabel: "Total sales",
        total: 11_455_000,
        rows: [
          { row: 21, date: "13 May", text: "INV-1181", amount: 3_215_000 },
          { row: 22, date: "14 May", text: "INV-1182", amount: 5_760_000 },
          { row: 23, date: "15 May", text: "INV-1183", amount: 2_480_000 },
        ],
      },
      {
        name: "ledger.xlsx",
        totalLabel: "Total recorded",
        total: 17_215_000,
        rows: [
          { row: 41, date: "13 May", text: "INV-1181", amount: 3_215_000 },
          { row: 42, date: "14 May", text: "INV-1182", amount: 5_760_000 },
          { row: 57, date: "14 May", text: "INV-1182", amount: 5_760_000, marked: true },
          { row: 58, date: "15 May", text: "INV-1183", amount: 2_480_000 },
        ],
      },
    ],
    answer: "Yes. Invoice INV-1182 is in the ledger twice.",
    causes: [{ where: "Ledger, row 57", what: "Same invoice, date and amount as row 42", amount: 5_760_000 }],
    fix: ["Reverse the second entry, keep the first"],
  },
];
