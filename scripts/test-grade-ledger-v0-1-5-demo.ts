import { readFileSync } from "fs";
import { generateGradeLedgerDemoV015 } from "./generate-grade-ledger-v0-1-5-demo";
import { verifyFilesV015 } from "./verify-grade-ledger-v0-1-5";
import {
  buildTeacherConsoleResult,
  buildStudentSummaryV017,
  defaultTeacherConsoleInput,
  defaultPolicyProfile,
  policyProfileToRule,
  verifyTeacherConsoleArtifacts,
} from "../apps/grade-ledger-teacher-console/gradeConsole";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  readRecordIndex,
  savePolicy,
  saveRecord,
  searchRecords,
} from "../apps/grade-ledger-teacher-console/localStore";
import { verificationLabel } from "../apps/grade-ledger-teacher-console/consoleI18n";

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
  buildStudentSummaryV017(
    consoleResult.receipt,
    consoleResult.rule,
    consoleResult.sidecar
  ).includes("This is a calculation record, not a certificate."),
  "student summary must include the fixed disclaimer"
);

const profile = defaultPolicyProfile();
const serializedProfile = JSON.parse(JSON.stringify(profile));
assert(
  policyProfileToRule(serializedProfile).grading_items.length === 4,
  "policy profile must serialize and map to the existing teacher rule model"
);
assert(
  verificationLabel("ja", "MATCH") === "ルール一致を確認" &&
    verificationLabel("en", "MISMATCH") === "Rule inconsistency detected" &&
    verificationLabel("zh-TW", "UNVERIFIABLE") === "無法確認",
  "language verification labels must map without exposing raw status as primary copy"
);

const storeRoot = mkdtempSync(join(tmpdir(), "novara-teacher-console-"));
savePolicy(profile, storeRoot);
const storedRecord = saveRecord(
  consoleResult,
  verificationLabel("en", consoleResult.verification.result),
  storeRoot
);
assert(
  readRecordIndex(storeRoot).length === 1,
  "record save must create index.json"
);
assert(
  searchRecords(readRecordIndex(storeRoot), {
    student_ref: storedRecord.student_ref,
    course_id: storedRecord.course_id,
    assignment_id: storedRecord.assignment_id,
    computed_letter_grade: "B",
    result: "MATCH",
  }).length === 1,
  "record index search must filter saved records"
);
assert(
  searchRecords(readRecordIndex(storeRoot), { query: "not-present" }).length ===
    0,
  "record index search must reject non-matching free text"
);
rmSync(storeRoot, { recursive: true, force: true });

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
