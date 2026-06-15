import { readFileSync } from "fs";
import {
  buildGradeLedgerReceipt,
  verifyGradeLedgerReceipt,
  type GradeLedgerInput,
  type GradeLedgerReceipt
} from "../shared/gradeLedgerEngine";
function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}
const input = JSON.parse(readFileSync("data/sample-grade-ledger.json", "utf8")) as GradeLedgerInput;
const matchReceipt = buildGradeLedgerReceipt(input, "STUDENT001");
const mismatchReceipt = buildGradeLedgerReceipt(input, "STUDENT002");
const matchResult = verifyGradeLedgerReceipt(matchReceipt);
const mismatchResult = verifyGradeLedgerReceipt(mismatchReceipt);
assert(matchResult.result === "MATCH", "STUDENT001 should be MATCH");
assert(matchResult.fail_codes.length === 0, "STUDENT001 should have no fail codes");
assert(mismatchResult.result === "MISMATCH", "STUDENT002 should be MISMATCH");
assert(
  mismatchResult.fail_codes.includes("FAIL_TOTAL_MISMATCH"),
  "STUDENT002 should include FAIL_TOTAL_MISMATCH"
);
assert(
  mismatchResult.fail_codes.includes("FAIL_LETTER_GRADE_MISMATCH"),
  "STUDENT002 should include FAIL_LETTER_GRADE_MISMATCH"
);
const tamperedReceipt: GradeLedgerReceipt = JSON.parse(JSON.stringify(mismatchReceipt));
for (const check of tamperedReceipt.checks) {
  if (check.result === "FAIL") {
    check.result = "PASS";
    delete check.fail_code;
  }
}
tamperedReceipt.verdict.result = "MATCH";
tamperedReceipt.verdict.fail_codes = [];
const tamperedResult = verifyGradeLedgerReceipt(tamperedReceipt);
assert(tamperedResult.result === "MISMATCH", "Tampered receipt should be MISMATCH");
assert(
  tamperedResult.fail_codes.includes("FAIL_VERDICT_RESULT_TAMPERED"),
  "Tampered receipt should include FAIL_VERDICT_RESULT_TAMPERED"
);
assert(
  tamperedResult.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "Tampered receipt should include FAIL_RECEIPT_DIGEST_MISMATCH"
);
assert(
  tamperedResult.fail_codes.includes("FAIL_RECEIPT_SIGNATURE_INVALID"),
  "Tampered receipt should include FAIL_RECEIPT_SIGNATURE_INVALID"
);
const signatureTamperedReceipt: GradeLedgerReceipt = JSON.parse(JSON.stringify(matchReceipt));
signatureTamperedReceipt.declared_result.declared_total = "99.99";
const signatureTamperedResult = verifyGradeLedgerReceipt(signatureTamperedReceipt);
assert(signatureTamperedResult.result === "MISMATCH", "Signature-tampered receipt should be MISMATCH");
assert(
  signatureTamperedResult.fail_codes.includes("FAIL_RECEIPT_SIGNATURE_INVALID"),
  "Signature-tampered receipt should include FAIL_RECEIPT_SIGNATURE_INVALID"
);
console.log("NOVARA GRADE LEDGER TESTS");
console.log("");
console.log("MATCH receipt:", matchResult.result);
console.log("Original mismatch receipt:", mismatchResult.result);
console.log("Tampered receipt:", tamperedResult.result);
console.log("Signature tampered receipt:", signatureTamperedResult.result);
console.log("");
console.log("PASS: all grade ledger checks passed");
