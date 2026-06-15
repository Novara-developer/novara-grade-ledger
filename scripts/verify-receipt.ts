import { readFileSync } from "fs";
import {
  verifyGradeLedgerReceipt,
  type GradeLedgerReceipt
} from "../shared/gradeLedgerEngine";

function main() {
  const receiptPath = process.argv[2];

  if (!receiptPath) {
    console.error("Usage: npm run verify:receipt -- <receipt-json-path>");
    process.exit(1);
  }

  const raw = readFileSync(receiptPath, "utf8");
  const receipt = JSON.parse(raw) as GradeLedgerReceipt;
  const result = verifyGradeLedgerReceipt(receipt);

  console.log("NOVARA RECEIPT VERIFIER");
  console.log("");
  console.log("Receipt:", receiptPath);
  console.log("Decision:", receipt.decision_id);
  console.log("Schema:", receipt.schema_version || "unknown");
  console.log("Issuer:", receipt.issuer?.issuer_id || "unknown");
  console.log("Result:", result.result);
  console.log("Fail codes:", result.fail_codes.length === 0 ? "NONE" : result.fail_codes.join(", "));
  console.log("Receipt digest:", result.receipt_digest);
}

main();
