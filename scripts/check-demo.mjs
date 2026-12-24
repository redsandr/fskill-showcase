// Checks the made-up numbers of the home page demo: the causes must add up to the difference between the two files,
// and every cause must name a marked row with the same amount. Run: node scripts/check-demo.mjs
import { questions } from "../app/demo-data.ts";

const problems = [];
for (const { id, files, causes } of questions) {
  const gap = Math.abs(files[0].total - files[1].total);
  const explained = causes.reduce((sum, cause) => sum + cause.amount, 0);
  if (gap !== explained) problems.push(`${id}: difference ${gap}, causes ${explained}`);
  const marked = files.flatMap((file) => file.rows).filter((row) => row.marked);
  if (marked.length !== causes.length) problems.push(`${id}: ${marked.length} marked rows, ${causes.length} causes`);
  for (const cause of causes) {
    if (!marked.some((row) => cause.where.endsWith(`row ${row.row}`) && Math.abs(row.amount) === cause.amount)) problems.push(`${id}: no marked row for "${cause.where}"`);
  }
  for (const file of files) {
    if (file.totalLabel === "Closing balance") continue; // the opening balance is not shown
    const sum = file.rows.reduce((total, row) => total + row.amount, 0);
    if (sum !== file.total) problems.push(`${id}: ${file.name} rows add up to ${sum}, not ${file.total}`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Demo numbers: ${questions.length} questions add up`);
