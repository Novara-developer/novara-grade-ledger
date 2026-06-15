import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { basename, join } from "path";
import { fileURLToPath } from "url";
import {
  buildGradeReceiptV015,
  buildHumanReviewSidecarV015,
  verifyGradeReceiptV015,
  type GradeReceiptV015,
  type HumanReviewSidecarV015,
  type TeacherRuleDocumentV015
} from "../shared/gradeLedgerDemoV015";
import type { GradeLedgerInput } from "../shared/gradeLedgerEngine";
import { parseRuleFactsCsvV015 } from "../shared/teacherRulesV015";
import { runTeacherRulesRunnerV015 } from "./teacher-rules-runner-v0-1-5";

const DEFAULT_OUT_DIR = "out/grade-ledger-v0-1-5-demo";
const RULE_PATH = "data/grade-ledger-v0-1-5/teacher-rule.json";

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function summaryText(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar: HumanReviewSidecarV015 | undefined
): string {
  const verification = verifyGradeReceiptV015(receipt, rule, sidecar);
  const itemLines = receipt.input_scores.map((score) => {
    const item = rule.grading_items.find((candidate) => candidate.item_id === score.item_id);
    const weight = item?.weight ?? 0;
    const contribution = (score.raw_score / score.max_score) * weight;
    return `- ${score.item_name}: ${score.raw_score}/${score.max_score} x ${weight}% = ${contribution.toFixed(2)} points`;
  });
  const adjustmentLines = receipt.rule_trace.rule_applications
    .filter((application) => application.rule_type === "late_penalty" || application.rule_type === "manual_adjustment")
    .map((application) => `- ${application.rule_id} ${application.rule_type}: ${application.delta || "0.00"} points`);

  return [
    "Novara Grade Ledger v0.1.5 Grade Explanation",
    "",
    `Student: ${receipt.student_ref}`,
    `Decision: ${receipt.decision_id}`,
    `Rule used: ${rule.course_id} / ${rule.assignment_id || rule.grading_context} / policy ${rule.policy_version}`,
    `Rule author: ${rule.rule_author}`,
    "",
    "Score calculation:",
    ...itemLines,
    `- Base weighted score: ${receipt.rule_trace.base_score}`,
    ...adjustmentLines,
    `- Final total: ${receipt.computed_total}`,
    `Assigned letter grade: ${receipt.computed_letter_grade}`,
    "",
    `Teacher reviewed: ${sidecar ? "YES" : "NO"}`,
    ...(sidecar
      ? [
          `Reviewer: ${sidecar.reviewer_ref}`,
          `Review status: ${sidecar.review_status}`,
          `Teacher comment: ${sidecar.teacher_comment}`
        ]
      : []),
    `Verifier result: ${verification.result}`,
    ...(verification.fail_codes.length ? [`Fail codes: ${verification.fail_codes.join(", ")}`] : []),
    "",
    "Unlike a normal spreadsheet, Novara binds the rule, inputs, calculation, review, and result with tamper-evident digests."
  ].join("\n") + "\n";
}

export function generateGradeLedgerDemoV015(outDir = DEFAULT_OUT_DIR): {
  outDir: string;
  validReceipt: string;
  validSidecar: string;
  tamperedReceipt: string;
  tamperedSidecar: string;
} {
  const sourceDir = join(outDir, ".source");
  rmSync(outDir, { recursive: true, force: true });
  const source = runTeacherRulesRunnerV015({ outDir: sourceDir });
  const rule = JSON.parse(readFileSync(RULE_PATH, "utf8")) as TeacherRuleDocumentV015;
  const input = JSON.parse(readFileSync(source.grade_ledger_input_path, "utf8")) as GradeLedgerInput;
  const facts = parseRuleFactsCsvV015(
    readFileSync("data/teacher-starter-kit/rule_facts.csv", "utf8"),
    rule.operational_rules
  );
  const receiptsDir = join(outDir, "receipts");
  const sidecarsDir = join(outDir, "review-sidecars");
  const summariesDir = join(outDir, "summaries");
  const tamperedDir = join(outDir, "tampered");
  mkdirSync(receiptsDir, { recursive: true });
  mkdirSync(sidecarsDir, { recursive: true });
  mkdirSync(summariesDir, { recursive: true });
  mkdirSync(tamperedDir, { recursive: true });
  const generatedAt = process.env.NOVARA_FIXED_TIME_UTC || rule.created_at;
  const verificationResults: Array<{ student_ref: string; result: string; fail_codes: string[] }> = [];

  for (const legacyReceipt of source.receipts) {
    const studentId = input.final_grades.find((grade) => legacyReceipt.decision_id.endsWith(`-${grade.student_id}`))?.student_id;
    if (!studentId) throw new Error(`Could not resolve student for ${legacyReceipt.decision_id}.`);
    const hasReview = source.review_notes.some((note) => note.decision_id === legacyReceipt.decision_id);
    const sidecarFile = hasReview ? `review-sidecars/${studentId}.json` : undefined;
    const receipt = buildGradeReceiptV015({
      decisionId: legacyReceipt.decision_id,
      studentId,
      teacherRuleRef: RULE_PATH,
      rule,
      inputScores: input.scores
        .filter((score) => score.student_id === studentId)
        .map((score) => ({
          item_id: score.component_id,
          item_name: rule.grading_items.find((item) => item.item_id === score.component_id)?.name || score.component_id,
          raw_score: score.raw_score,
          max_score: score.max_score
        })),
      facts: facts.filter((fact) => fact.student_id === studentId),
      generatedAt,
      sidecarRef: sidecarFile
    });
    let sidecar: HumanReviewSidecarV015 | undefined;
    if (hasReview) {
      const manual = receipt.rule_trace.rule_applications.find(
        (application) => application.rule_type === "manual_adjustment" && Number(application.delta) !== 0
      );
      sidecar = buildHumanReviewSidecarV015({
        sidecar_type: "grade_ledger_human_review",
        schema_version: "0.1.5",
        review_id: `REVIEW-${receipt.decision_id}`,
        decision_id: receipt.decision_id,
        reviewer_ref: rule.teacher_id || rule.rule_author,
        review_status: manual ? "REVIEWED_CHANGED" : "REVIEWED_NO_CHANGE",
        reviewed_at: generatedAt,
        teacher_comment: manual?.teacher_reason || "Teacher reviewed the calculation and requested no change.",
        changes_requested: [],
        correction: manual
          ? { field: "computed_total", previous_value: manual.before_score, corrected_value: manual.after_score }
          : null,
        linked_receipt_digest: receipt.receipt_digest
      });
      writeJson(join(sidecarsDir, `${studentId}.json`), sidecar);
    }
    writeJson(join(receiptsDir, `${studentId}.json`), receipt);
    writeFileSync(join(summariesDir, `${studentId}.txt`), summaryText(receipt, rule, sidecar), "utf8");
    const verification = verifyGradeReceiptV015(receipt, rule, sidecar);
    verificationResults.push({ student_ref: studentId, result: verification.result, fail_codes: verification.fail_codes });
  }

  const validReceiptPath = join(receiptsDir, "STUDENT_B.json");
  const validSidecarPath = join(sidecarsDir, "STUDENT_B.json");
  const tamperedReceipt = clone(JSON.parse(readFileSync(validReceiptPath, "utf8")) as GradeReceiptV015);
  tamperedReceipt.computed_total = "99.00";
  const tamperedReceiptPath = join(tamperedDir, "STUDENT_B-receipt-tampered.json");
  writeJson(tamperedReceiptPath, tamperedReceipt);
  const tamperedSidecar = clone(JSON.parse(readFileSync(validSidecarPath, "utf8")) as HumanReviewSidecarV015);
  tamperedSidecar.teacher_comment = "This comment was altered after review.";
  const tamperedSidecarPath = join(tamperedDir, "STUDENT_B-sidecar-tampered.json");
  writeJson(tamperedSidecarPath, tamperedSidecar);
  writeJson(join(outDir, "verification-results.json"), verificationResults);
  rmSync(sourceDir, { recursive: true, force: true });

  return {
    outDir,
    validReceipt: validReceiptPath,
    validSidecar: validSidecarPath,
    tamperedReceipt: tamperedReceiptPath,
    tamperedSidecar: tamperedSidecarPath
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = generateGradeLedgerDemoV015();
  console.log("NOVARA GRADE LEDGER v0.1.5 DEMO GENERATED");
  console.log(`output_dir: ${result.outDir}`);
  console.log(`valid_receipt: ${basename(result.validReceipt)}`);
  console.log(`tampered_receipt: ${basename(result.tamperedReceipt)}`);
}
