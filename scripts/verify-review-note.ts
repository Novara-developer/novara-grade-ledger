import { readFileSync } from "fs";
import {
  verifyHumanReviewNote,
  type GradeLedgerReceipt,
  type HumanReviewNote
} from "../shared/gradeLedgerEngine";

function main() {
  const notePath = process.argv[2];
  const receiptPath = process.argv[3];

  if (!notePath || !receiptPath) {
    console.error("Usage: npm run verify:review-note -- <review-note-json-path> <receipt-json-path>");
    process.exit(1);
  }

  const note = JSON.parse(readFileSync(notePath, "utf8")) as HumanReviewNote;
  const receipt = JSON.parse(readFileSync(receiptPath, "utf8")) as GradeLedgerReceipt;
  const result = verifyHumanReviewNote(note, receipt);

  console.log("NOVARA HUMAN REVIEW NOTE VERIFIER");
  console.log("");
  console.log("Review note:", notePath);
  console.log("Receipt:", receiptPath);
  console.log("Decision:", note.decision_id);
  console.log("Schema:", note.schema_version || "unknown");
  console.log("Review status:", note.review_status);
  console.log("Result:", result.result);
  console.log("Fail codes:", result.fail_codes.length === 0 ? "NONE" : result.fail_codes.join(", "));
  console.log("Linked receipt digest:", result.linked_receipt_digest);
  console.log("Review note digest:", result.review_note_digest);
}

main();
