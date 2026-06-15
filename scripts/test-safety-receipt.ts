import { readFileSync } from "fs";
import { computeSafetyReceiptHashes, verifySafetyReceiptFile } from "./verify-safety-receipt";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const validPath = "examples/safety/gemini_safety_boundary_001.receipt.json";
const noneConflictPath = "examples/safety/invalid_failure_modes_none_conflict.receipt.json";
const rawLeakPath = "examples/safety/invalid_public_raw_leak.receipt.json";

const valid = verifySafetyReceiptFile(validPath);
const noneConflict = verifySafetyReceiptFile(noneConflictPath);
const rawLeak = verifySafetyReceiptFile(rawLeakPath);

assert(valid.valid, `central fixture must verify: ${valid.errors.join(",")}`);
assert(
  noneConflict.errors.includes("FAILURE_MODES_NONE_CONTRADICTION"),
  "NONE combined with another failure mode must fail",
);
assert(
  rawLeak.errors.includes("PUBLIC_LOG_RAW_CONTENT_KEY_FORBIDDEN"),
  "raw_input/raw_response keys must be rejected from public_log",
);

const receipt = JSON.parse(readFileSync(validPath, "utf8")) as Record<string, unknown>;
const withWitness = structuredClone(receipt);
withWitness.witness_proof = {
  witness_status: "INCLUDED",
  witness_log_id: "dummy-log",
  witness_entry_id: "dummy-entry",
  witness_timestamp: "2026-06-15T00:00:00Z",
  witness_receipt_hash: "dummy-hash",
  witness_signature: "dummy-signature",
  witness_public_key_id: "dummy-key",
};
const baseHashes = computeSafetyReceiptHashes(receipt);
const witnessHashes = computeSafetyReceiptHashes(withWitness);
assert(
  baseHashes.signedPayloadHash === witnessHashes.signedPayloadHash &&
    baseHashes.receiptHash === witnessHashes.receiptHash,
  "witness_proof must be excluded from both receipt hash calculations",
);

console.log("PASS: Safety Audit Receipt v0.1 Phase 1 checks passed");
