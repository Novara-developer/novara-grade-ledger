import { readFileSync } from "fs";
import {
  buildGradeLedgerReceipt,
  buildHumanReviewNote,
  verifyHumanReviewNote,
  type GradeLedgerInput,
  type HumanReviewNote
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

const matchNote = buildHumanReviewNote(matchReceipt, {
  review_status: "NOT_REQUIRED",
  reviewer_role: "teacher_mock",
  reason_codes: [],
  review_summary: "Synthetic sample: computed and declared grade evidence match; no human review required."
});

const mismatchNote = buildHumanReviewNote(mismatchReceipt, {
  review_status: "REVIEW_REQUIRED",
  reviewer_role: "teacher_mock",
  reason_codes: ["CALCULATION_MISMATCH", "LETTER_GRADE_MISMATCH"],
  review_summary: "Synthetic sample: declared total and letter grade should be reviewed against the computed evidence."
});

const matchResult = verifyHumanReviewNote(matchNote, matchReceipt);
const mismatchResult = verifyHumanReviewNote(mismatchNote, mismatchReceipt);

assert(matchResult.result === "MATCH", "STUDENT001 review note should be MATCH");
assert(matchResult.fail_codes.length === 0, "STUDENT001 review note should have no fail codes");
assert(mismatchResult.result === "MATCH", "STUDENT002 review note should verify against its receipt");
assert(mismatchResult.fail_codes.length === 0, "STUDENT002 review note should have no review-note fail codes");

const tamperedNote: HumanReviewNote = JSON.parse(JSON.stringify(mismatchNote));
tamperedNote.review_status = "REVIEWED_NO_CHANGE";
tamperedNote.review_summary = "Synthetic sample: tampered review summary.";
const tamperedResult = verifyHumanReviewNote(tamperedNote, mismatchReceipt);

assert(tamperedResult.result === "MISMATCH", "Tampered review note should be MISMATCH");
assert(
  tamperedResult.fail_codes.includes("FAIL_REVIEW_NOTE_DIGEST_MISMATCH"),
  "Tampered review note should include FAIL_REVIEW_NOTE_DIGEST_MISMATCH"
);

const wrongReceiptResult = verifyHumanReviewNote(mismatchNote, matchReceipt);
assert(wrongReceiptResult.result === "MISMATCH", "Review note linked to the wrong receipt should be MISMATCH");
assert(
  wrongReceiptResult.fail_codes.includes("FAIL_REVIEW_NOTE_RECEIPT_DIGEST_MISMATCH"),
  "Wrong receipt should include FAIL_REVIEW_NOTE_RECEIPT_DIGEST_MISMATCH"
);
assert(
  wrongReceiptResult.fail_codes.includes("FAIL_REVIEW_NOTE_DECISION_ID_MISMATCH"),
  "Wrong receipt should include FAIL_REVIEW_NOTE_DECISION_ID_MISMATCH"
);

console.log("NOVARA HUMAN REVIEW NOTE TESTS");
console.log("");
console.log("STUDENT001 review note:", matchResult.result);
console.log("STUDENT002 review note:", mismatchResult.result);
console.log("Tampered review note:", tamperedResult.result);
console.log("Wrong receipt link:", wrongReceiptResult.result);
console.log("");
console.log("PASS: all human review note checks passed");
