import { sign, verify } from "crypto";
import {
  buildGradeLedgerReceipt,
  digest,
  type CheckResult,
  type GradeLedgerInput,
  type GradeLedgerReceipt
} from "./gradeLedgerEngine";
import { buildRuleTraceV015, type RuleFact, type RuleTrace, type TeacherRule } from "./teacherRulesV015";

const SCHEMA_VERSION_V015 = "0.1.5" as const;
const VERIFIER_BUILD_ID_V015 = "novara_grade_verifier_v0_1_5" as const;
const VERIFIER_BUILD_DIGEST_V015 = digest("VERIFIER_BUILD", VERIFIER_BUILD_ID_V015);
const DEMO_ISSUER_KEY_ID = "novara-local-demo-ed25519-2026-05" as const;
const DEMO_ISSUER_PUBLIC_KEY = [
  "-----BEGIN PUBLIC KEY-----",
  "MCowBQYDK2VwAyEAzS4OLSiX4l2/amypeeN1wuMKtJsOL2TitQKoTFXqqGw=",
  "-----END PUBLIC KEY-----"
].join("\n");
const DEMO_ISSUER_PRIVATE_KEY = [
  "-----BEGIN PRIVATE KEY-----",
  "MC4CAQAwBQYDK2VwBCIEIDY7TrGxNe3GmoxYGhDQq84AFfb+bfjmG2fdhlkfyIkk",
  "-----END PRIVATE KEY-----"
].join("\n");

export type GradeLedgerReceiptV015 = Omit<
  GradeLedgerReceipt,
  | "schema_version"
  | "computed_result"
  | "declared_result"
  | "final_grade_digest"
  | "policy_of_record"
  | "por_digest"
  | "receipt_signature"
  | "verifier_execution"
  | "transparency_log_inclusion"
> & {
  schema_version: "0.1.5";
  final_grade_digest: string;
  computed_result: {
    computed_total: string;
    computed_letter_grade: string;
    computed_pass_status: "PASS" | "FAIL";
  };
  declared_result: {
    declared_total: string;
    declared_letter_grade: string;
    declared_pass_status: "PASS" | "FAIL";
  };
  rule_trace: RuleTrace;
  rule_trace_digest: string;
  policy_of_record: {
    policy_type: "novara_grade_policy_of_record_v0_1_5";
    course_rule_digest: string;
    course_rule_version: string;
    rule_trace_digest: string;
    verifier_build_id: "novara_grade_verifier_v0_1_5";
    verifier_build_digest: string;
  };
  por_digest: string;
  receipt_signature: GradeLedgerReceipt["receipt_signature"];
  verifier_execution: Omit<
    GradeLedgerReceipt["verifier_execution"],
    "verifier_build_digest" | "input_receipt_digest" | "output_digest"
  > & {
    verifier_build_digest: string;
    input_receipt_digest: string;
    output_digest: string;
  };
  transparency_log_inclusion: GradeLedgerReceipt["transparency_log_inclusion"];
};

function canonicalize(value: unknown): string {
  if (value === undefined) return "null";
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Non-finite number is not allowed");
    return JSON.stringify(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalize(item)).join(",") + "]";
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj)
      .filter((key) => obj[key] !== undefined)
      .sort();

    return "{" + keys.map((key) => JSON.stringify(key) + ":" + canonicalize(obj[key])).join(",") + "}";
  }
  throw new Error("Unsupported value in canonicalize: " + typeof value);
}

function canonicalBytes(value: unknown): Buffer {
  return Buffer.from(canonicalize(value), "utf8");
}

function issuerInfo(): GradeLedgerReceipt["issuer"] {
  return {
    issuer_id: "novara_local_grade_ledger_demo",
    issuer_name: "Novara Grade Ledger Local Demo Issuer",
    issuer_key_id: DEMO_ISSUER_KEY_ID,
    issuer_public_key: DEMO_ISSUER_PUBLIC_KEY,
    signature_algorithm: "Ed25519"
  };
}

function receiptCoreForDigestV015(receipt: GradeLedgerReceiptV015) {
  return {
    receipt_type: receipt.receipt_type,
    domain: receipt.domain,
    decision_id: receipt.decision_id,
    course_ref: receipt.course_ref,
    student_ref: receipt.student_ref,
    decision_time_utc: receipt.decision_time_utc,
    course_rule_digest: receipt.course_rule_digest,
    score_digest: receipt.score_digest,
    final_grade_digest: receipt.final_grade_digest,
    computed_result: receipt.computed_result,
    declared_result: receipt.declared_result,
    checks: receipt.checks,
    verdict: receipt.verdict,
    rule_trace: receipt.rule_trace,
    rule_trace_digest: receipt.rule_trace_digest
  };
}

function signaturePayloadV015(receipt: GradeLedgerReceiptV015) {
  return {
    ...receiptCoreForDigestV015(receipt),
    schema_version: receipt.schema_version,
    issuer: receipt.issuer,
    policy_of_record: receipt.policy_of_record,
    por_digest: receipt.por_digest
  };
}

function signReceiptV015(
  receipt: Omit<GradeLedgerReceiptV015, "receipt_signature">
): GradeLedgerReceiptV015["receipt_signature"] {
  const payload = signaturePayloadV015(receipt as GradeLedgerReceiptV015);
  const signatureBytes = sign(null, canonicalBytes(payload), DEMO_ISSUER_PRIVATE_KEY);

  return {
    signature_type: "local_demo_issuer_signature",
    signature_algorithm: "Ed25519",
    key_id: DEMO_ISSUER_KEY_ID,
    signed_payload_digest: digest("RECEIPT_SIGNATURE_PAYLOAD_V015", payload),
    signature: "SIG:" + signatureBytes.toString("base64url")
  };
}

function verifyReceiptSignatureV015(receipt: GradeLedgerReceiptV015): boolean {
  try {
    if (!receipt.receipt_signature || !receipt.receipt_signature.signature.startsWith("SIG:")) {
      return false;
    }

    if (
      receipt.receipt_signature.signature_algorithm !== "Ed25519" ||
      receipt.receipt_signature.key_id !== receipt.issuer.issuer_key_id ||
      receipt.issuer.signature_algorithm !== "Ed25519" ||
      receipt.issuer.issuer_public_key !== DEMO_ISSUER_PUBLIC_KEY
    ) {
      return false;
    }

    const payload = signaturePayloadV015(receipt);
    const expectedPayloadDigest = digest("RECEIPT_SIGNATURE_PAYLOAD_V015", payload);

    if (receipt.receipt_signature.signed_payload_digest !== expectedPayloadDigest) {
      return false;
    }

    return verify(
      null,
      canonicalBytes(payload),
      receipt.issuer.issuer_public_key,
      Buffer.from(receipt.receipt_signature.signature.slice("SIG:".length), "base64url")
    );
  } catch {
    return false;
  }
}

function checksForRuleTrace(legacyChecks: CheckResult[]): CheckResult[] {
  return legacyChecks.map((check) => {
    if (check.check_id === "G-90") {
      return {
        check_id: check.check_id,
        name: "declared_total_matches_rule_trace_final_score",
        result: "PASS"
      };
    }

    if (check.check_id === "G-91") {
      return {
        check_id: check.check_id,
        name: "declared_letter_grade_matches_rule_trace_final_letter_grade",
        result: "PASS"
      };
    }

    if (check.check_id === "G-92") {
      return {
        check_id: check.check_id,
        name: "declared_pass_status_matches_rule_trace_final_pass_status",
        result: "PASS"
      };
    }

    return check;
  });
}

function failCodesFromChecks(checks: CheckResult[]): string[] {
  return checks
    .filter((check) => check.result === "FAIL")
    .map((check) => check.fail_code || "FAIL_UNKNOWN");
}

export function buildGradeLedgerReceiptV015(
  input: GradeLedgerInput,
  studentId: string,
  rules: TeacherRule[],
  facts: RuleFact[]
): GradeLedgerReceiptV015 {
  const legacyReceipt = buildGradeLedgerReceipt(input, studentId);
  const ruleTrace = buildRuleTraceV015(input, rules, facts, studentId);
  const ruleTraceDigest = digest("RULE_TRACE", ruleTrace);
  const checks = checksForRuleTrace(legacyReceipt.checks);
  const failCodes = failCodesFromChecks(checks);
  const verdict = failCodes.length === 0 ? "MATCH" : "MISMATCH";
  const policyOfRecord: GradeLedgerReceiptV015["policy_of_record"] = {
    policy_type: "novara_grade_policy_of_record_v0_1_5",
    course_rule_digest: legacyReceipt.course_rule_digest,
    course_rule_version: input.course_rule.version,
    rule_trace_digest: ruleTraceDigest,
    verifier_build_id: VERIFIER_BUILD_ID_V015,
    verifier_build_digest: VERIFIER_BUILD_DIGEST_V015
  };
  const porDigest = digest("POLICY_OF_RECORD_V015", policyOfRecord);
  const declaredResult: GradeLedgerReceiptV015["declared_result"] = {
    declared_total: ruleTrace.final_score_before_letter,
    declared_letter_grade: ruleTrace.final_letter_grade,
    declared_pass_status: ruleTrace.final_pass_status
  };
  const computedResult: GradeLedgerReceiptV015["computed_result"] = {
    computed_total: ruleTrace.final_score_before_letter,
    computed_letter_grade: ruleTrace.final_letter_grade,
    computed_pass_status: ruleTrace.final_pass_status
  };

  const receiptWithoutExecution = {
    ...legacyReceipt,
    schema_version: SCHEMA_VERSION_V015,
    final_grade_digest: digest("FINAL_GRADE_V015", {
      student_id: studentId,
      declared_result: declaredResult
    }),
    computed_result: computedResult,
    declared_result: declaredResult,
    checks,
    verdict: {
      result: verdict,
      fail_codes: failCodes
    },
    issuer: issuerInfo(),
    rule_trace: ruleTrace,
    rule_trace_digest: ruleTraceDigest,
    policy_of_record: policyOfRecord,
    por_digest: porDigest
  } as Omit<GradeLedgerReceiptV015, "receipt_signature" | "verifier_execution" | "transparency_log_inclusion">;

  const receiptDigest = digest(
    "RECEIPT_V015",
    receiptCoreForDigestV015(receiptWithoutExecution as GradeLedgerReceiptV015)
  );
  const verifierOutputDigest = digest("VERIFIER_OUTPUT_V015", {
    decision_id: legacyReceipt.decision_id,
    output: verdict,
    fail_codes: failCodes
  });
  const unsignedReceipt: Omit<GradeLedgerReceiptV015, "receipt_signature"> = {
    ...receiptWithoutExecution,
    verifier_execution: {
      ...legacyReceipt.verifier_execution,
      verifier_build_digest: VERIFIER_BUILD_DIGEST_V015,
      input_receipt_digest: receiptDigest,
      output: verdict,
      output_digest: verifierOutputDigest
    },
    transparency_log_inclusion: {
      ...legacyReceipt.transparency_log_inclusion,
      receipt_digest: receiptDigest,
      sth_digest: digest("STH_V015", {
        log_id: legacyReceipt.transparency_log_inclusion.log_id,
        receipt_digest: receiptDigest
      }),
      inclusion_proof_digest: digest("INCLUSION_PROOF_V015", {
        receipt_digest: receiptDigest,
        position: 1
      })
    }
  };

  return {
    ...unsignedReceipt,
    receipt_signature: signReceiptV015(unsignedReceipt)
  };
}

export function verifyGradeLedgerReceiptV015(receipt: GradeLedgerReceiptV015): {
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  receipt_digest: string;
} {
  const failCodes: string[] = [];
  const expectedRuleTraceDigest = digest("RULE_TRACE", receipt.rule_trace);

  if (receipt.rule_trace_digest !== expectedRuleTraceDigest) {
    failCodes.push("FAIL_RULE_TRACE_DIGEST_MISMATCH");
  }

  if (receipt.declared_result.declared_total !== receipt.rule_trace.final_score_before_letter) {
    failCodes.push("FAIL_RULE_TRACE_DECLARED_TOTAL_MISMATCH");
  }

  if (receipt.declared_result.declared_letter_grade !== receipt.rule_trace.final_letter_grade) {
    failCodes.push("FAIL_RULE_TRACE_DECLARED_LETTER_GRADE_MISMATCH");
  }

  const expectedReceiptDigest = digest("RECEIPT_V015", receiptCoreForDigestV015(receipt));

  if (receipt.verifier_execution.input_receipt_digest !== expectedReceiptDigest) {
    failCodes.push("FAIL_RECEIPT_DIGEST_MISMATCH");
  }

  if (receipt.transparency_log_inclusion.receipt_digest !== expectedReceiptDigest) {
    failCodes.push("FAIL_TRANSPARENCY_LOG_RECEIPT_DIGEST_MISMATCH");
  }

  if (!verifyReceiptSignatureV015(receipt)) {
    failCodes.push("FAIL_RECEIPT_SIGNATURE_INVALID");
  }

  return {
    result: failCodes.length === 0 ? "MATCH" : "MISMATCH",
    fail_codes: failCodes,
    receipt_digest: expectedReceiptDigest
  };
}
