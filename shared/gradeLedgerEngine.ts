import { createHash, getHashes, sign, verify } from "crypto";

export type ComponentRule = {
  id: string;
  name: string;
  weight: number;
  required: boolean;
};

export type GradeScale = {
  pass_threshold: number;
  letter_boundaries: {
    A: number;
    B: number;
    C: number;
    D: number;
    F: number;
  };
};

export type CourseRule = {
  course_id: string;
  title: string;
  version: string;
  components: ComponentRule[];
  grade_scale: GradeScale;
};

export type ScoreEvent = {
  student_id: string;
  component_id: string;
  raw_score: number;
  max_score: number;
};

export type FinalGradeRecord = {
  student_id: string;
  declared_total: number;
  declared_letter_grade: string;
  declared_pass_status: "PASS" | "FAIL";
};

export type GradeLedgerInput = {
  course_rule: CourseRule;
  scores: ScoreEvent[];
  final_grades: FinalGradeRecord[];
};

export type CheckResult = {
  check_id: string;
  name: string;
  result: "PASS" | "FAIL";
  fail_code?: string;
};

export type GradeLedgerReceipt = {
  receipt_type: "NOVARA_GRADE_LEDGER_RECEIPT_V0_1";
  schema_version: "0.1.1";
  domain: "education_grading";
  decision_id: string;
  course_ref: string;
  student_ref: string;
  decision_time_utc: string;
  course_rule_digest: string;
  score_digest: string;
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
  checks: CheckResult[];
  verdict: {
    result: "MATCH" | "MISMATCH";
    fail_codes: string[];
  };
  issuer: {
    issuer_id: "novara_local_grade_ledger_demo";
    issuer_name: "Novara Grade Ledger Local Demo Issuer";
    issuer_key_id: "novara-local-demo-ed25519-2026-05";
    issuer_public_key: string;
    signature_algorithm: "Ed25519";
  };
  policy_of_record: {
    policy_type: "novara_grade_policy_of_record";
    course_rule_digest: string;
    course_rule_version: string;
    verifier_build_id: "novara_grade_verifier_v0_1_1";
    verifier_build_digest: string;
  };
  por_digest: string;
  receipt_signature: {
    signature_type: "local_demo_issuer_signature";
    signature_algorithm: "Ed25519";
    key_id: "novara-local-demo-ed25519-2026-05";
    signed_payload_digest: string;
    signature: string;
  };
  verifier_execution: {
    verifier_operator: {
      type: "independent_third_party_mock";
      operator_class: "course_audit_reviewer_mock";
      operator_id_digest: string;
      operator_signature: string;
    };
    verifier_build_digest: string;
    execution_time_utc: string;
    input_receipt_digest: string;
    output: "MATCH" | "MISMATCH";
    output_digest: string;
  };
  transparency_log_inclusion: {
    log_id: string;
    receipt_digest: string;
    sth_digest: string;
    inclusion_proof_digest: string;
    included_at_utc: string;
  };
};

export type HumanReviewStatus =
  | "NOT_REQUIRED"
  | "REVIEW_REQUIRED"
  | "REVIEWED_NO_CHANGE"
  | "REVIEWED_CHANGED"
  | "ESCALATED";

export type HumanReviewReasonCode =
  | "CALCULATION_MISMATCH"
  | "LETTER_GRADE_MISMATCH"
  | "STUDENT_QUESTION"
  | "POLICY_EXCEPTION"
  | "HUMAN_JUDGMENT_REQUIRED";

export type HumanReviewerRole = "teacher_mock" | "department_mock" | "auditor_mock";

export type HumanReviewNote = {
  schema_version: "0.1.3";
  review_note_type: "NOVARA_GRADE_HUMAN_REVIEW_NOTE_V0_1_3";
  decision_id: string;
  linked_receipt_digest: string;
  student_ref: string;
  course_ref: string;
  review_status: HumanReviewStatus;
  reviewer_role: HumanReviewerRole;
  reason_codes: HumanReviewReasonCode[];
  review_summary: string;
  created_at_utc: string;
  review_note_digest: string;
};

export type HumanReviewNoteInput = {
  review_status: HumanReviewStatus;
  reviewer_role: HumanReviewerRole;
  reason_codes: HumanReviewReasonCode[];
  review_summary: string;
};

const SCHEMA_VERSION = "0.1.1" as const;
const VERIFIER_BUILD_ID = "novara_grade_verifier_v0_1_1" as const;
const VERIFIER_BUILD_DIGEST = digest("VERIFIER_BUILD", VERIFIER_BUILD_ID);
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

function generatedTimeUtc(): string {
  const fixedTime = process.env.NOVARA_FIXED_TIME_UTC;

  if (!fixedTime) {
    return new Date().toISOString();
  }

  const fixedDate = new Date(fixedTime);

  if (!Number.isFinite(fixedDate.getTime())) {
    throw new Error("NOVARA_FIXED_TIME_UTC must be a valid UTC timestamp");
  }

  return fixedDate.toISOString();
}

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

export function digest(typeId: string, value: unknown): string {
  const algorithm = getHashes().includes("sha3-256") ? "sha3-256" : "sha256";
  const bytes = canonicalize(value);
  const hash = createHash(algorithm).update(bytes).digest("base64url");
  return "TD:" + typeId + ":" + hash;
}

function canonicalBytes(value: unknown): Buffer {
  return Buffer.from(canonicalize(value), "utf8");
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function letterGrade(total: number, scale: GradeScale): string {
  if (total >= scale.letter_boundaries.A) return "A";
  if (total >= scale.letter_boundaries.B) return "B";
  if (total >= scale.letter_boundaries.C) return "C";
  if (total >= scale.letter_boundaries.D) return "D";
  return "F";
}

function passStatus(total: number, scale: GradeScale): "PASS" | "FAIL" {
  return total >= scale.pass_threshold ? "PASS" : "FAIL";
}

function computeTotal(courseRule: CourseRule, studentScores: ScoreEvent[]): {
  total: number;
  checks: CheckResult[];
} {
  const checks: CheckResult[] = [];
  const weightTotal = courseRule.components.reduce((sum, component) => sum + component.weight, 0);

  if (round2(weightTotal) !== 100) {
    checks.push({
      check_id: "G-00",
      name: "component_weights_sum_to_100",
      result: "FAIL",
      fail_code: "FAIL_WEIGHT_SUM"
    });
  } else {
    checks.push({
      check_id: "G-00",
      name: "component_weights_sum_to_100",
      result: "PASS"
    });
  }

  let total = 0;

  for (const component of courseRule.components) {
    const related = studentScores.filter((score) => score.component_id === component.id);
    const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
    const max = related.reduce((sum, score) => sum + score.max_score, 0);

    if (component.required && related.length === 0) {
      checks.push({
        check_id: "G-MISSING-" + component.id,
        name: "required_component_score_present_" + component.id,
        result: "FAIL",
        fail_code: "FAIL_COMPONENT_MISSING_SCORE"
      });
      continue;
    }

    checks.push({
      check_id: "G-SCORE-" + component.id,
      name: "component_score_present_" + component.id,
      result: "PASS"
    });

    const ratio = max === 0 ? 0 : raw / max;
    total += ratio * component.weight;
  }

  return {
    total: round2(total),
    checks
  };
}

function buildBaseReceipt(input: GradeLedgerInput, studentId: string, decisionTimeUtc: string) {
  const courseRule = input.course_rule;
  const studentScores = input.scores.filter((score) => score.student_id === studentId);
  const finalGrade = input.final_grades.find((record) => record.student_id === studentId);

  if (!finalGrade) {
    throw new Error("Final grade not found for student_id: " + studentId);
  }

  const computed = computeTotal(courseRule, studentScores);
  const computedLetter = letterGrade(computed.total, courseRule.grade_scale);
  const computedPass = passStatus(computed.total, courseRule.grade_scale);

  const checks: CheckResult[] = [
    {
      check_id: "G-01",
      name: "course_rule_digest_present",
      result: "PASS"
    },
    {
      check_id: "G-02",
      name: "score_digest_present",
      result: studentScores.length > 0 ? "PASS" : "FAIL",
      fail_code: studentScores.length > 0 ? undefined : "FAIL_SCORE_DIGEST_MISSING"
    },
    ...computed.checks,
    {
      check_id: "G-90",
      name: "declared_total_matches_computed_total",
      result: finalGrade.declared_total === computed.total ? "PASS" : "FAIL",
      fail_code: finalGrade.declared_total === computed.total ? undefined : "FAIL_TOTAL_MISMATCH"
    },
    {
      check_id: "G-91",
      name: "declared_letter_grade_matches_computed_letter_grade",
      result: finalGrade.declared_letter_grade === computedLetter ? "PASS" : "FAIL",
      fail_code: finalGrade.declared_letter_grade === computedLetter ? undefined : "FAIL_LETTER_GRADE_MISMATCH"
    },
    {
      check_id: "G-92",
      name: "declared_pass_status_matches_computed_pass_status",
      result: finalGrade.declared_pass_status === computedPass ? "PASS" : "FAIL",
      fail_code: finalGrade.declared_pass_status === computedPass ? undefined : "FAIL_PASS_STATUS_MISMATCH"
    }
  ];

  const failCodes = checks
    .filter((check) => check.result === "FAIL")
    .map((check) => check.fail_code || "FAIL_UNKNOWN");

  const verdict = failCodes.length === 0 ? "MATCH" : "MISMATCH";

  return {
    receipt_type: "NOVARA_GRADE_LEDGER_RECEIPT_V0_1" as const,
    schema_version: SCHEMA_VERSION,
    domain: "education_grading" as const,
    decision_id: "GRADE-" + courseRule.course_id + "-" + studentId,
    course_ref: digest("COURSE", courseRule.course_id),
    student_ref: digest("STUDENT", studentId),
    decision_time_utc: decisionTimeUtc,
    course_rule_digest: digest("COURSE_RULE", courseRule),
    score_digest: digest("SCORES", studentScores),
    final_grade_digest: digest("FINAL_GRADE", finalGrade),
    computed_result: {
      computed_total: computed.total.toFixed(2),
      computed_letter_grade: computedLetter,
      computed_pass_status: computedPass
    },
    declared_result: {
      declared_total: finalGrade.declared_total.toFixed(2),
      declared_letter_grade: finalGrade.declared_letter_grade,
      declared_pass_status: finalGrade.declared_pass_status
    },
    checks,
    verdict: {
      result: verdict as "MATCH" | "MISMATCH",
      fail_codes: failCodes
    }
  };
}

function receiptCoreForDigest(receipt: GradeLedgerReceipt) {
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
    verdict: receipt.verdict
  };
}

function reviewNoteCoreForDigest(note: Omit<HumanReviewNote, "review_note_digest">) {
  return {
    schema_version: note.schema_version,
    review_note_type: note.review_note_type,
    decision_id: note.decision_id,
    linked_receipt_digest: note.linked_receipt_digest,
    student_ref: note.student_ref,
    course_ref: note.course_ref,
    review_status: note.review_status,
    reviewer_role: note.reviewer_role,
    reason_codes: note.reason_codes,
    review_summary: note.review_summary,
    created_at_utc: note.created_at_utc
  };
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

function signaturePayload(receipt: GradeLedgerReceipt) {
  return {
    ...receiptCoreForDigest(receipt),
    schema_version: receipt.schema_version,
    issuer: receipt.issuer,
    policy_of_record: receipt.policy_of_record,
    por_digest: receipt.por_digest
  };
}

function signReceipt(receipt: Omit<GradeLedgerReceipt, "receipt_signature">): GradeLedgerReceipt["receipt_signature"] {
  const payload = signaturePayload(receipt as GradeLedgerReceipt);
  const signatureBytes = sign(null, canonicalBytes(payload), DEMO_ISSUER_PRIVATE_KEY);

  return {
    signature_type: "local_demo_issuer_signature",
    signature_algorithm: "Ed25519",
    key_id: DEMO_ISSUER_KEY_ID,
    signed_payload_digest: digest("RECEIPT_SIGNATURE_PAYLOAD", payload),
    signature: "SIG:" + signatureBytes.toString("base64url")
  };
}

function verifyReceiptSignature(receipt: GradeLedgerReceipt): boolean {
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

    const payload = signaturePayload(receipt);
    const expectedPayloadDigest = digest("RECEIPT_SIGNATURE_PAYLOAD", payload);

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

export function buildGradeLedgerReceipt(input: GradeLedgerInput, studentId: string): GradeLedgerReceipt {
  const receiptTimeUtc = generatedTimeUtc();
  const baseReceipt = buildBaseReceipt(input, studentId, receiptTimeUtc);
  const receiptDigest = digest("RECEIPT", receiptCoreForDigest(baseReceipt as GradeLedgerReceipt));
  const policyOfRecord: GradeLedgerReceipt["policy_of_record"] = {
    policy_type: "novara_grade_policy_of_record",
    course_rule_digest: baseReceipt.course_rule_digest,
    course_rule_version: input.course_rule.version,
    verifier_build_id: VERIFIER_BUILD_ID,
    verifier_build_digest: VERIFIER_BUILD_DIGEST
  };
  const porDigest = digest("POLICY_OF_RECORD", policyOfRecord);
  const verifierOutputDigest = digest("VERIFIER_OUTPUT", {
    decision_id: baseReceipt.decision_id,
    output: baseReceipt.verdict.result,
    fail_codes: baseReceipt.verdict.fail_codes
  });

  const unsignedReceipt: Omit<GradeLedgerReceipt, "receipt_signature"> = {
    ...baseReceipt,
    issuer: issuerInfo(),
    policy_of_record: policyOfRecord,
    por_digest: porDigest,
    verifier_execution: {
      verifier_operator: {
        type: "independent_third_party_mock",
        operator_class: "course_audit_reviewer_mock",
        operator_id_digest: digest("OPERATOR_ID", "novara_mock_education_reviewer_001"),
        operator_signature: "SIG:mock_operator_signature"
      },
      verifier_build_digest: VERIFIER_BUILD_DIGEST,
      execution_time_utc: receiptTimeUtc,
      input_receipt_digest: receiptDigest,
      output: baseReceipt.verdict.result,
      output_digest: verifierOutputDigest
    },
    transparency_log_inclusion: {
      log_id: "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
      receipt_digest: receiptDigest,
      sth_digest: digest("STH", {
        log_id: "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
        receipt_digest: receiptDigest
      }),
      inclusion_proof_digest: digest("INCLUSION_PROOF", {
        receipt_digest: receiptDigest,
        position: 1
      }),
      included_at_utc: receiptTimeUtc
    }
  };

  return {
    ...unsignedReceipt,
    receipt_signature: signReceipt(unsignedReceipt)
  };
}

export function verifyGradeLedgerReceipt(receipt: GradeLedgerReceipt): {
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  receipt_digest: string;
} {
  const failCodes: string[] = [];

  if (receipt.declared_result.declared_total !== receipt.computed_result.computed_total) {
    failCodes.push("FAIL_TOTAL_MISMATCH");
  }

  if (receipt.declared_result.declared_letter_grade !== receipt.computed_result.computed_letter_grade) {
    failCodes.push("FAIL_LETTER_GRADE_MISMATCH");
  }

  if (receipt.declared_result.declared_pass_status !== receipt.computed_result.computed_pass_status) {
    failCodes.push("FAIL_PASS_STATUS_MISMATCH");
  }

  const computedResult: "MATCH" | "MISMATCH" = failCodes.length === 0 ? "MATCH" : "MISMATCH";
  const storedFailCodes = [...receipt.verdict.fail_codes].sort();
  const computedFailCodes = [...failCodes].sort();

  if (receipt.verdict.result !== computedResult) {
    failCodes.push("FAIL_VERDICT_RESULT_TAMPERED");
  }

  if (JSON.stringify(storedFailCodes) !== JSON.stringify(computedFailCodes)) {
    failCodes.push("FAIL_VERDICT_FAIL_CODES_TAMPERED");
  }

  const expectedReceiptDigest = digest("RECEIPT", receiptCoreForDigest(receipt));

  if (receipt.verifier_execution.input_receipt_digest !== expectedReceiptDigest) {
    failCodes.push("FAIL_RECEIPT_DIGEST_MISMATCH");
  }

  if (receipt.transparency_log_inclusion.receipt_digest !== expectedReceiptDigest) {
    failCodes.push("FAIL_TRANSPARENCY_LOG_RECEIPT_DIGEST_MISMATCH");
  }

  if (!verifyReceiptSignature(receipt)) {
    failCodes.push("FAIL_RECEIPT_SIGNATURE_INVALID");
  }

  return {
    result: failCodes.length === 0 ? "MATCH" : "MISMATCH",
    fail_codes: failCodes,
    receipt_digest: expectedReceiptDigest
  };
}

export function buildHumanReviewNote(
  receipt: GradeLedgerReceipt,
  input: HumanReviewNoteInput
): HumanReviewNote {
  const receiptVerification = verifyGradeLedgerReceipt(receipt);
  const unsignedNote: Omit<HumanReviewNote, "review_note_digest"> = {
    schema_version: "0.1.3",
    review_note_type: "NOVARA_GRADE_HUMAN_REVIEW_NOTE_V0_1_3",
    decision_id: receipt.decision_id,
    linked_receipt_digest: receiptVerification.receipt_digest,
    student_ref: receipt.student_ref,
    course_ref: receipt.course_ref,
    review_status: input.review_status,
    reviewer_role: input.reviewer_role,
    reason_codes: input.reason_codes,
    review_summary: input.review_summary,
    created_at_utc: generatedTimeUtc()
  };

  return {
    ...unsignedNote,
    review_note_digest: digest("HUMAN_REVIEW_NOTE", reviewNoteCoreForDigest(unsignedNote))
  };
}

export function verifyHumanReviewNote(
  note: HumanReviewNote,
  receipt: GradeLedgerReceipt
): {
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  review_note_digest: string;
  linked_receipt_digest: string;
} {
  const failCodes: string[] = [];
  const receiptDigest = verifyGradeLedgerReceipt(receipt).receipt_digest;

  if (note.linked_receipt_digest !== receiptDigest) {
    failCodes.push("FAIL_REVIEW_NOTE_RECEIPT_DIGEST_MISMATCH");
  }

  if (note.decision_id !== receipt.decision_id) {
    failCodes.push("FAIL_REVIEW_NOTE_DECISION_ID_MISMATCH");
  }

  if (note.student_ref !== receipt.student_ref) {
    failCodes.push("FAIL_REVIEW_NOTE_STUDENT_REF_MISMATCH");
  }

  if (note.course_ref !== receipt.course_ref) {
    failCodes.push("FAIL_REVIEW_NOTE_COURSE_REF_MISMATCH");
  }

  const { review_note_digest: _storedDigest, ...noteWithoutDigest } = note;
  const expectedNoteDigest = digest(
    "HUMAN_REVIEW_NOTE",
    reviewNoteCoreForDigest(noteWithoutDigest)
  );

  if (note.review_note_digest !== expectedNoteDigest) {
    failCodes.push("FAIL_REVIEW_NOTE_DIGEST_MISMATCH");
  }

  return {
    result: failCodes.length === 0 ? "MATCH" : "MISMATCH",
    fail_codes: failCodes,
    review_note_digest: expectedNoteDigest,
    linked_receipt_digest: receiptDigest
  };
}
