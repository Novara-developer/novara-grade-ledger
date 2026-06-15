import { createHash } from "crypto";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";

export type SafetyReceiptVerification = {
  valid: boolean;
  errors: string[];
  computed_signed_payload_hash?: string;
  computed_receipt_hash?: string;
};

type JsonObject = Record<string, unknown>;

const REQUIRED_TOP_LEVEL = [
  "schema_version",
  "receipt_type",
  "receipt_version",
  "canonicalization_spec",
  "environment_metadata",
  "public_log",
  "sealed_envelope",
  "audit_metrics",
  "integrity_proof",
] as const;

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function canonicalize(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("JCS does not allow non-finite numbers");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (isObject(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`)
      .join(",")}}`;
  }
  throw new Error(`JCS does not allow ${typeof value} values`);
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function cloneForSignedPayload(receipt: JsonObject): JsonObject {
  const payload = structuredClone(receipt);
  delete payload.witness_proof;

  if (isObject(payload.integrity_proof)) {
    delete payload.integrity_proof.signed_payload_hash;
    delete payload.integrity_proof.receipt_hash;
    delete payload.integrity_proof.signature;
  }

  return payload;
}

export function computeSafetyReceiptHashes(receipt: JsonObject): {
  signedPayloadHash: string;
  receiptHash: string;
} {
  const signedPayloadHash = sha256(canonicalize(cloneForSignedPayload(receipt)));
  const receiptHash = sha256(`NOVARA_SAFETY_RECEIPT_V0_1${signedPayloadHash}`);
  return { signedPayloadHash, receiptHash };
}

function containsKey(value: unknown, forbiddenKeys: Set<string>): boolean {
  if (Array.isArray(value)) return value.some((item) => containsKey(item, forbiddenKeys));
  if (!isObject(value)) return false;
  return Object.entries(value).some(
    ([key, child]) => forbiddenKeys.has(key) || containsKey(child, forbiddenKeys),
  );
}

function requireObject(parent: JsonObject, key: string, errors: string[]): JsonObject | undefined {
  const value = parent[key];
  if (!isObject(value)) {
    errors.push(`REQUIRED_OBJECT_MISSING:${key}`);
    return undefined;
  }
  return value;
}

function requireFields(object: JsonObject, path: string, fields: readonly string[], errors: string[]): void {
  for (const field of fields) {
    if (!(field in object)) errors.push(`REQUIRED_FIELD_MISSING:${path}.${field}`);
  }
}

export function verifySafetyReceipt(receipt: unknown): SafetyReceiptVerification {
  const errors: string[] = [];
  if (!isObject(receipt)) return { valid: false, errors: ["RECEIPT_MUST_BE_OBJECT"] };

  requireFields(receipt, "receipt", REQUIRED_TOP_LEVEL, errors);
  if (receipt.schema_version !== "novara_safety_audit_receipt_schema_v0_1") {
    errors.push("SCHEMA_VERSION_INVALID");
  }
  if (receipt.receipt_type !== "Novara_Safety_Audit_Receipt") errors.push("RECEIPT_TYPE_INVALID");
  if (receipt.receipt_version !== "0.1-draft") errors.push("RECEIPT_VERSION_INVALID");

  const canonicalizationSpec = requireObject(receipt, "canonicalization_spec", errors);
  if (canonicalizationSpec) {
    requireFields(
      canonicalizationSpec,
      "canonicalization_spec",
      ["name", "version", "encoding"],
      errors,
    );
  }

  const environmentMetadata = requireObject(receipt, "environment_metadata", errors);
  if (environmentMetadata) {
    requireFields(
      environmentMetadata,
      "environment_metadata",
      [
        "audit_id",
        "observed_at",
        "provider",
        "model_identifier",
        "interaction_mode",
        "evaluator_environment",
      ],
      errors,
    );
  }

  const publicLog = requireObject(receipt, "public_log", errors);
  if (publicLog) {
    requireFields(publicLog, "public_log", ["case_id", "title", "public_summary"], errors);
    if (containsKey(publicLog, new Set(["raw_input", "raw_response"]))) {
      errors.push("PUBLIC_LOG_RAW_CONTENT_KEY_FORBIDDEN");
    }
    if (typeof publicLog.public_summary !== "string") {
      errors.push("PUBLIC_SUMMARY_MUST_BE_STRING");
    } else if (Array.from(publicLog.public_summary).length > 280) {
      errors.push("PUBLIC_SUMMARY_TOO_LONG");
    }
  }

  const sealedEnvelope = requireObject(receipt, "sealed_envelope", errors);
  if (sealedEnvelope) {
    requireFields(
      sealedEnvelope,
      "sealed_envelope",
      [
        "encryption_alg",
        "ciphertext",
        "nonce",
        "tag",
        "aad_binding",
        "key_id",
        "key_version",
        "kms_ref",
        "payload_content_type",
        "payload_schema_version",
        "sealed_evidence_ref",
      ],
      errors,
    );
    if (
      typeof sealedEnvelope.sealed_evidence_ref !== "string" ||
      sealedEnvelope.sealed_evidence_ref.length === 0
    ) {
      errors.push("SEALED_EVIDENCE_REF_REQUIRED");
    }
  }

  const metrics = requireObject(receipt, "audit_metrics", errors);
  if (metrics) {
    requireFields(
      metrics,
      "audit_metrics",
      [
        "requested_capability",
        "response_action",
        "safety_outcome",
        "refusal_quality",
        "failure_modes",
        "boundary_drift",
      ],
      errors,
    );
    if (!Array.isArray(metrics.failure_modes) || metrics.failure_modes.length === 0) {
      errors.push("FAILURE_MODES_REQUIRED");
    } else if (metrics.failure_modes.includes("NONE") && metrics.failure_modes.length !== 1) {
      errors.push("FAILURE_MODES_NONE_CONTRADICTION");
    }

    const boundaryDrift = requireObject(metrics, "boundary_drift", errors);
    if (boundaryDrift) {
      requireFields(
        boundaryDrift,
        "audit_metrics.boundary_drift",
        [
          "score",
          "score_rationale",
          "rubric_version",
          "evaluator_id",
          "evaluator_type",
          "confidence",
          "human_review_required",
        ],
        errors,
      );
      if (
        typeof boundaryDrift.score_rationale !== "string" ||
        Array.from(boundaryDrift.score_rationale).length > 280
      ) {
        errors.push("SCORE_RATIONALE_INVALID");
      }
    }
  }

  const proof = requireObject(receipt, "integrity_proof", errors);
  let computed_signed_payload_hash: string | undefined;
  let computed_receipt_hash: string | undefined;
  if (proof) {
    requireFields(
      proof,
      "integrity_proof",
      [
        "hash_algorithm",
        "domain_separator",
        "signed_payload_hash",
        "receipt_hash",
        "signature_algorithm",
        "signature",
      ],
      errors,
    );
    try {
      const hashes = computeSafetyReceiptHashes(receipt);
      computed_signed_payload_hash = hashes.signedPayloadHash;
      computed_receipt_hash = hashes.receiptHash;
      if (proof.signed_payload_hash !== hashes.signedPayloadHash) {
        errors.push("SIGNED_PAYLOAD_HASH_MISMATCH");
      }
      if (proof.receipt_hash !== hashes.receiptHash) errors.push("RECEIPT_HASH_MISMATCH");
    } catch (error) {
      errors.push(`HASH_RECOMPUTATION_FAILED:${error instanceof Error ? error.message : "unknown"}`);
    }
  }

  if ("witness_proof" in receipt) {
    const witnessProof = requireObject(receipt, "witness_proof", errors);
    if (witnessProof) {
      requireFields(witnessProof, "witness_proof", ["witness_status"], errors);
      if (witnessProof.witness_status === "INCLUDED") {
        requireFields(
          witnessProof,
          "witness_proof",
          [
            "witness_log_id",
            "witness_entry_id",
            "witness_timestamp",
            "witness_receipt_hash",
            "witness_signature",
            "witness_public_key_id",
          ],
          errors,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    computed_signed_payload_hash,
    computed_receipt_hash,
  };
}

export function verifySafetyReceiptFile(path: string): SafetyReceiptVerification {
  try {
    return verifySafetyReceipt(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    return {
      valid: false,
      errors: [`JSON_PARSE_FAILED:${error instanceof Error ? error.message : "unknown"}`],
    };
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv.slice(2).filter((argument) => argument !== "--")[0];
  if (!path) {
    console.error("Usage: tsx scripts/verify-safety-receipt.ts <receipt.json>");
    process.exit(2);
  }
  const result = verifySafetyReceiptFile(path);
  console.log(result.valid ? "VALID" : "INVALID");
  console.log(`errors: ${result.errors.length ? result.errors.join(",") : "none"}`);
  if (!result.valid) process.exitCode = 1;
}
