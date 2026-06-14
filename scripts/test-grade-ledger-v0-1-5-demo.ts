import { readFileSync } from "fs";
import { generateGradeLedgerDemoV015 } from "./generate-grade-ledger-v0-1-5-demo";
import { verifyFilesV015 } from "./verify-grade-ledger-v0-1-5";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const output = generateGradeLedgerDemoV015("out/grade-ledger-v0-1-5-test");
const valid = verifyFilesV015(output.validReceipt, output.validSidecar);
const tamperedReceipt = verifyFilesV015(output.tamperedReceipt, output.validSidecar);
const tamperedSidecar = verifyFilesV015(output.validReceipt, output.tamperedSidecar);

assert(valid.result === "MATCH", "valid receipt and sidecar must MATCH");
assert(tamperedReceipt.result === "MISMATCH", "tampered receipt must MISMATCH");
assert(tamperedReceipt.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"), "tampered receipt must fail its digest");
assert(tamperedReceipt.fail_codes.includes("FAIL_TOTAL_MISMATCH"), "tampered total must fail recomputation");
assert(tamperedSidecar.result === "MISMATCH", "tampered sidecar must MISMATCH");
assert(tamperedSidecar.fail_codes.includes("FAIL_SIDECAR_DIGEST_MISMATCH"), "tampered sidecar must fail its digest");
assert(
  readFileSync("out/grade-ledger-v0-1-5-test/summaries/STUDENT_B.txt", "utf8").includes("Verifier result: MATCH"),
  "summary must include verifier result"
);

console.log("NOVARA GRADE LEDGER v0.1.5 DEMO TESTS");
console.log(`valid: ${valid.result}`);
console.log(`tampered receipt: ${tamperedReceipt.result} ${tamperedReceipt.fail_codes.join(",")}`);
console.log(`tampered sidecar: ${tamperedSidecar.result} ${tamperedSidecar.fail_codes.join(",")}`);
console.log("PASS: v0.1.5 portable demo checks passed");
