import { readFileSync } from "fs";
import { generateGradeLedgerDemoV015 } from "./generate-grade-ledger-v0-1-5-demo";
import { verifyFilesV015 } from "./verify-grade-ledger-v0-1-5";
import {
  buildTeacherConsoleResult,
  buildStudentSummaryV017,
  defaultTeacherConsoleInput,
  verifyTeacherConsoleArtifacts,
} from "../apps/grade-ledger-teacher-console/gradeConsole";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const output = generateGradeLedgerDemoV015("out/grade-ledger-v0-1-5-test");
const valid = verifyFilesV015(output.validReceipt, output.validSidecar);
const tamperedReceipt = verifyFilesV015(
  output.tamperedReceipt,
  output.validSidecar
);
const tamperedSidecar = verifyFilesV015(
  output.validReceipt,
  output.tamperedSidecar
);

assert(valid.result === "MATCH", "valid receipt and sidecar must MATCH");
assert(tamperedReceipt.result === "MISMATCH", "tampered receipt must MISMATCH");
assert(
  tamperedReceipt.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "tampered receipt must fail its digest"
);
assert(
  tamperedReceipt.fail_codes.includes("FAIL_TOTAL_MISMATCH"),
  "tampered total must fail recomputation"
);
assert(tamperedSidecar.result === "MISMATCH", "tampered sidecar must MISMATCH");
assert(
  tamperedSidecar.fail_codes.includes("FAIL_SIDECAR_DIGEST_MISMATCH"),
  "tampered sidecar must fail its digest"
);
assert(
  readFileSync(
    "out/grade-ledger-v0-1-5-test/summaries/STUDENT_B.txt",
    "utf8"
  ).includes("Verifier result: MATCH"),
  "summary must include verifier result"
);

const consoleResult = buildTeacherConsoleResult(defaultTeacherConsoleInput);
assert(
  consoleResult.summary.base_score === "80.00",
  "teacher console sample base score must be 80.00"
);
assert(
  consoleResult.summary.late_penalty === "-4.00",
  "teacher console sample late penalty must be -4.00"
);
assert(
  consoleResult.summary.manual_adjustment === "3.00",
  "teacher console sample adjustment must be 3.00"
);
assert(
  consoleResult.summary.final_total === "79.00",
  "teacher console sample final total must be 79.00"
);
assert(
  consoleResult.summary.letter_grade === "B",
  "teacher console sample letter grade must be B"
);
assert(
  consoleResult.verification.result === "MATCH",
  "teacher console sample must MATCH"
);
assert(
  consoleResult.verification_copy.label === "ルール一致を確認",
  "teacher console must use Receipt Reader MATCH copy"
);
assert(
  buildStudentSummaryV017(
    consoleResult.receipt,
    consoleResult.rule,
    consoleResult.sidecar
  ).includes("これは計算記録です。証明書ではありません。"),
  "student summary must include the fixed disclaimer"
);

const consoleTamperedReceipt = JSON.parse(
  JSON.stringify(consoleResult.receipt)
);
consoleTamperedReceipt.computed_total = "99.00";
const consoleReceiptVerification = verifyTeacherConsoleArtifacts(
  consoleTamperedReceipt,
  consoleResult.rule,
  consoleResult.sidecar
);
assert(
  consoleReceiptVerification.result === "MISMATCH",
  "teacher console receipt tamper must MISMATCH"
);
assert(
  consoleReceiptVerification.fail_codes.includes(
    "FAIL_RECEIPT_DIGEST_MISMATCH"
  ),
  "teacher console receipt tamper must fail its digest"
);
assert(
  consoleReceiptVerification.fail_codes.includes("FAIL_TOTAL_MISMATCH"),
  "teacher console receipt tamper must fail total recomputation"
);

const consoleTamperedSidecar = JSON.parse(
  JSON.stringify(consoleResult.sidecar)
);
consoleTamperedSidecar.teacher_comment =
  "This teacher comment was altered after review.";
const consoleSidecarVerification = verifyTeacherConsoleArtifacts(
  consoleResult.receipt,
  consoleResult.rule,
  consoleTamperedSidecar
);
assert(
  consoleSidecarVerification.result === "MISMATCH",
  "teacher console sidecar tamper must MISMATCH"
);
assert(
  consoleSidecarVerification.fail_codes.includes(
    "FAIL_SIDECAR_DIGEST_MISMATCH"
  ),
  "teacher console sidecar tamper must fail its digest"
);

console.log("NOVARA GRADE LEDGER v0.1.5 DEMO TESTS");
console.log(`valid: ${valid.result}`);
console.log(
  `tampered receipt: ${tamperedReceipt.result} ${tamperedReceipt.fail_codes.join(",")}`
);
console.log(
  `tampered sidecar: ${tamperedSidecar.result} ${tamperedSidecar.fail_codes.join(",")}`
);
console.log(
  `teacher console valid: ${consoleResult.verification.result} ${consoleResult.summary.final_total} ${consoleResult.summary.letter_grade}`
);
console.log(
  `teacher console receipt tamper: ${consoleReceiptVerification.result} ${consoleReceiptVerification.fail_codes.join(",")}`
);
console.log(
  `teacher console sidecar tamper: ${consoleSidecarVerification.result} ${consoleSidecarVerification.fail_codes.join(",")}`
);
console.log("PASS: v0.1.5 portable demo checks passed");
