import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import { verifyGradeLedgerReceiptV015, type GradeLedgerReceiptV015 } from "../shared/gradeLedgerReceiptV015";
import { runTeacherRulesRunnerV015 } from "./teacher-rules-runner-v0-1-5";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}

const result = runTeacherRulesRunnerV015();
const receiptsDir = join(result.output_dir, "receipts");

assert(existsSync(result.output_dir), "script should generate output directory");
assert(statSync(result.output_dir).isDirectory(), "output path should be a directory");
assert(existsSync(result.grade_ledger_input_path), "grade-ledger-input.json should exist");
assert(existsSync(receiptsDir), "receipts directory should exist");
assert(statSync(receiptsDir).isDirectory(), "receipts path should be a directory");
assert(existsSync(result.verification_results_path), "verification-results.json should exist");
assert(existsSync(result.index_path), "index.txt should exist");
assert(existsSync(result.teacher_summary_path), "teacher-summary.txt should exist");
assert(existsSync(result.student_explanations_dir), "student-explanations directory should exist");
assert(statSync(result.student_explanations_dir).isDirectory(), "student-explanations path should be a directory");

const receiptFiles = readdirSync(receiptsDir)
  .filter((file) => file.endsWith(".json"))
  .sort();

assert(receiptFiles.length > 0, "receipts should exist");
assert(receiptFiles.length === result.verification_results.generated_receipt_count, "receipt count should match verification summary");
assert(result.verification_results.result === "MATCH", "verification summary should be MATCH");

const explanationFiles = readdirSync(result.student_explanations_dir)
  .filter((file) => file.endsWith(".txt"))
  .sort();

assert(
  explanationFiles.length === receiptFiles.length,
  "one student explanation should exist per generated receipt/student"
);

for (const receiptFile of receiptFiles) {
  const receipt = JSON.parse(readFileSync(join(receiptsDir, receiptFile), "utf8")) as GradeLedgerReceiptV015;
  const verification = verifyGradeLedgerReceiptV015(receipt);

  assert(receipt.schema_version === "0.1.5", `${receiptFile} should be a v0.1.5 receipt`);
  assert(verification.result === "MATCH", `${receiptFile} should verify MATCH`);
  assert(verification.fail_codes.length === 0, `${receiptFile} should have no verification fail codes`);

  const explanationFile = receiptFile.replace(/\.json$/, ".txt");
  assert(explanationFiles.includes(explanationFile), `${explanationFile} should exist for ${receiptFile}`);
  const explanation = readFileSync(join(result.student_explanations_dir, explanationFile), "utf8");
  assert(
    explanation.includes(`Final score: ${receipt.rule_trace.final_score_before_letter}`),
    `${explanationFile} should include final score`
  );
  assert(
    explanation.includes(`Final letter grade: ${receipt.rule_trace.final_letter_grade}`),
    `${explanationFile} should include final letter grade`
  );
  assert(
    explanation.includes(`Final pass status: ${receipt.rule_trace.final_pass_status}`),
    `${explanationFile} should include final pass status`
  );
  assert(
    explanation.includes(
      "Novara records and verifies the calculation trail. Novara does not replace the teacher's judgment."
    ),
    `${explanationFile} should include the Novara disclaimer`
  );
}

const verificationResults = JSON.parse(readFileSync(result.verification_results_path, "utf8")) as typeof result.verification_results;
assert(verificationResults.result === "MATCH", "written verification-results.json should be MATCH");
assert(verificationResults.mismatch_count === 0, "written verification-results.json should have zero mismatches");

const indexText = readFileSync(result.index_path, "utf8");
assert(indexText.includes("Novara Grade Ledger v0.1.5 Teacher Rules Run"), "index.txt should identify the v0.1.5 run");
assert(indexText.includes("verification_result=MATCH"), "index.txt should include verification result");

const teacherSummary = readFileSync(result.teacher_summary_path, "utf8");
assert(teacherSummary.includes("Verification result: MATCH"), "teacher-summary.txt should include verification result");
assert(
  teacherSummary.includes(`Number of students: ${receiptFiles.length}`),
  "teacher-summary.txt should include student count"
);

console.log("NOVARA TEACHER RULES v0.1.5 RUNNER TESTS");
console.log("");
console.log("output_dir:", result.output_dir);
console.log("receipts:", receiptFiles.length);
console.log("verification:", verificationResults.result);
console.log("");
console.log("PASS: teacher rules runner v0.1.5 output checks passed");
