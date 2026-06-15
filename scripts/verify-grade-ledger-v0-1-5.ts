import { existsSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import {
  verifyGradeReceiptV015,
  type GradeReceiptV015,
  type HumanReviewSidecarV015,
  type TeacherRuleDocumentV015
} from "../shared/gradeLedgerDemoV015";

const DEFAULT_RULE_PATH = "data/grade-ledger-v0-1-5/teacher-rule.json";

export function verifyFilesV015(receiptPath: string, sidecarPath?: string, rulePath = DEFAULT_RULE_PATH) {
  const receipt = JSON.parse(readFileSync(receiptPath, "utf8")) as GradeReceiptV015;
  const rule = JSON.parse(readFileSync(rulePath, "utf8")) as TeacherRuleDocumentV015;
  const sidecar = sidecarPath && existsSync(sidecarPath)
    ? JSON.parse(readFileSync(sidecarPath, "utf8")) as HumanReviewSidecarV015
    : undefined;
  return verifyGradeReceiptV015(receipt, rule, sidecar);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2).filter((argument) => argument !== "--");
  const receiptPath = args[0];
  const sidecarPath = args[1];
  const rulePath = args[2] || DEFAULT_RULE_PATH;
  if (!receiptPath) {
    console.error("Usage: tsx scripts/verify-grade-ledger-v0-1-5.ts <receipt.json> [sidecar.json] [teacher-rule.json]");
    process.exit(2);
  }
  const result = verifyFilesV015(receiptPath, sidecarPath, rulePath);
  console.log(result.result);
  console.log(`decision_id: ${result.decision_id}`);
  console.log(`recomputed_total: ${result.recomputed_total}`);
  console.log(`recomputed_letter_grade: ${result.recomputed_letter_grade}`);
  console.log(`fail_codes: ${result.fail_codes.length ? result.fail_codes.join(",") : "none"}`);
  if (result.result === "MISMATCH") process.exitCode = 1;
}
