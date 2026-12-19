export type FeaturePage = Readonly<{
  title: string;
  summary: string;
  context: string;
  review: string;
  steps: readonly [string, string, string];
}>;

export const featurePages: Readonly<Record<string, FeaturePage>> = {
  "source-records": {
    title: "The receipt is in the cash log.",
    summary: "Receipt KK-017 is on row 18 of the petty cash log. It is not in the ledger.",
    context: "Every finding starts with the source: which file, which sheet, which row.",
    review: "Open the receipt, compare it with the ledger, and see the gap before any fix.",
    steps: ["Open the cash log at row 18", "Read receipt KK-017 for Rp250,000", "Keep the row as proof"],
  },
  "missing-transaction": {
    title: "One receipt is missing from the ledger.",
    summary: "The petty cash log has KK-017. The ledger doesn't.",
    context: "Fskill finds the row behind a difference and says what is missing.",
    review: "A finding is a lead to check. It is not a fix by itself.",
    steps: ["Compare the cash log with the ledger", "No entry matches KK-017", "Flag it for review"],
  },
  verification: {
    title: "Check the numbers before calling it an error.",
    summary: "The amount is compared with its source and the ledger first.",
    context: "Looking wrong is not enough. The numbers and their sources must agree.",
    review: "See which checks back the finding and what is still open. A missing fact becomes a question in the same reply; the report and preview are ready while you answer.",
    steps: ["Compare the amount with its source", "Check the related ledger entries", "Note what is still open"],
  },
  "correction-review": {
    title: "See the fix before it is applied.",
    summary: "Review the proposed entry and its effect before any file changes.",
    context: "Fskill asks before changing a file and works on a copy by default. Every revision updates that same copy.",
    review: "A preview is not approval. Your file stays the same until someone approves.",
    steps: ["Draft the fix", "Show the before and after", "Keep the books unchanged"],
  },
  approval: {
    title: "Your team makes the call.",
    summary: "A fix waits for a clear yes after someone has seen the preview.",
    context: "The agent can find problems and suggest fixes. It cannot approve its own fix.",
    review: "Check the proof, decide if the fix follows your process, then approve or decline.",
    steps: ["Show the preview to the reviewer", "Wait for a clear yes", "Record who decided"],
  },
  "month-end-close": {
    title: "Agree on the month-end tasks first.",
    summary: "Fskill reads your files and drafts a task list for the month-end close.",
    context: "Edit, remove or add tasks. Approving the list doesn't approve any fix; fixes are approved separately.",
    review: "Each task is approved on its own. Change a task and it needs approval again. Small jobs, like adding a column, skip the list.",
    steps: ["Read the month's files", "Draft the task list", "Run only the approved tasks"],
  },
  "workbook-migration": {
    title: "Check the new workbook against the old one.",
    summary: "Compare totals by branch and month, and find the row behind each difference.",
    context: "In this example, South Branch is Rp4,330,500 short for February.",
    review: "Your team decides when the new workbook is ready, after every difference is explained.",
    steps: ["Compare totals by branch and month", "Find the February difference", "Check what's left"],
  },
  "duplicate-sale": {
    title: "The same sale was recorded twice.",
    summary: "Entries JU-0302 and JU-0303 both record a Rp5,760,000 sale on 14 May.",
    context: "Check both entries and the reversal before deciding.",
    review: "The reversal is only a suggestion until someone approves it.",
    steps: ["Match the two entries", "Preview the reversal", "Wait for approval"],
  },
};
