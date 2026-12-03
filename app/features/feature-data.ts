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
    summary: "Receipt KK-017 appears on row 18 of a petty-cash log, but it has no matching ledger entry.",
    context: "A finance review starts with the source: which file, sheet, and row supports the finding?",
    review: "Open the recorded receipt, compare it with the ledger, and see the exact gap before considering a correction.",
    steps: ["Open the cash log at row 18", "Read receipt KK-017 for Rp250,000", "Keep the source row as evidence"],
  },
  "missing-transaction": {
    title: "One receipt has no ledger match.",
    summary: "The petty-cash log records KK-017. The ledger does not show the corresponding entry.",
    context: "Fskill follows a difference back to the source row and states what could not be matched.",
    review: "The finding is a lead for finance review. It does not authorize a correction by itself.",
    steps: ["Compare the cash log with the ledger", "No ledger entry matches KK-017", "Flag it as a lead for review"],
  },
  verification: {
    title: "Check the difference against the records.",
    summary: "Compare the reported amount with its source and the relevant ledger entries before treating it as an error.",
    context: "A familiar-looking pattern is not enough. The figures and their sources need to agree with the finding.",
    review: "See which checks support the conclusion and which questions still need an answer. A check that read no rows says so instead of looking like a pass.",
    steps: ["Compare the amount with its source", "Check the related ledger entries", "Mark what still needs an answer"],
  },
  "correction-review": {
    title: "See a correction before it is applied.",
    summary: "Review a proposed journal and its effect before it can change a source workbook.",
    context: "Before changing your file, Fskill asks once and works on a preview copy by default. Revisions update that same preview, so the reviewer inspects one file.",
    review: "A preview is not approval. The source file remains unchanged until the correction is approved.",
    steps: ["Draft the proposed journal", "Show its effect on the balances", "Keep the books unchanged"],
  },
  approval: {
    title: "The decision stays with your team.",
    summary: "A proposed correction waits for an explicit approval after the reviewer has seen its preview.",
    context: "The agent can prepare findings and proposals. It cannot approve its own correction.",
    review: "Review the evidence, decide whether the proposal follows your process, and approve or decline it.",
    steps: ["Prepare the preview for the reviewer", "Wait for an explicit approval", "Record the decision with its owner"],
  },
  "month-end-close": {
    title: "Set the close tasks before work begins.",
    summary: "Askboss reads the available files and prepares a draft task list for the month-end close.",
    context: "Edit, remove, or add tasks. Approval applies to the task list; corrections still need separate review.",
    review: "Each approval belongs to one task: change a task and its approval is asked again. Routine file work, such as adding a column, skips the list.",
    steps: ["Read the files for the close", "Draft the task list", "Run only the approved tasks"],
  },
  "workbook-migration": {
    title: "Check the new workbook against the old one.",
    summary: "Compare branch and period totals, trace a difference to its source, and check the agreed finish line.",
    context: "The migration example finds a February difference of Rp4,330,500 in South Branch sales.",
    review: "The team decides whether the new workbook is ready after the totals and exceptions are reviewed.",
    steps: ["Compare branch and period totals", "Trace the February difference", "Check the agreed finish line"],
  },
  "duplicate-sale": {
    title: "Two entries match the same sale.",
    summary: "The May 14 sales review finds matching journal entries JU-0302 and JU-0303 for Rp5,760,000.",
    context: "Inspect both source entries and the proposed reversal before deciding what should happen.",
    review: "The reversal remains a proposal until a reviewer approves it.",
    steps: ["Match the two journal entries", "Preview the reversal", "Wait for approval"],
  },
};
