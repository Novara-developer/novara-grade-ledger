import { digest, type GradeLedgerInput } from "./gradeLedgerEngine";
import { buildRuleTraceV015, type RuleFact, type RuleTrace, type TeacherRule } from "./teacherRulesV015";

export type TeacherRuleDocumentV015 = {
  course_id: string;
  assignment_id?: string;
  grading_context?: string;
  grading_items: Array<{
    item_id: string;
    name: string;
    weight: number;
    max_points: number;
  }>;
  grading_thresholds: Record<string, number> & { pass: number };
  letter_grade_policy: { A: number; B: number; C: number; D: number; F: number };
  operational_rules: TeacherRule[];
  rule_author: string;
  teacher_id?: string;
  created_at: string;
  policy_version: string;
};

export type PortableInputScoreV015 = {
  item_id: string;
  item_name: string;
  raw_score: number;
  max_score: number;
};

export type GradeReceiptV015 = {
  receipt_type: "grade_ledger";
  schema_version: "0.1.5";
  decision_id: string;
  course_ref: string;
  student_ref: string;
  teacher_rule_ref: string;
  input_scores: PortableInputScoreV015[];
  rule_facts: RuleFact[];
  computed_total: string;
  computed_letter_grade: string;
  rule_digest: string;
  receipt_digest: string;
  generated_at: string;
  rule_trace: RuleTrace;
  human_review_sidecar_ref?: string;
};

export type HumanReviewSidecarV015 = {
  sidecar_type: "grade_ledger_human_review";
  schema_version: "0.1.5";
  review_id: string;
  decision_id: string;
  reviewer_ref: string;
  review_status: "REVIEWED_NO_CHANGE" | "REVIEWED_CHANGED" | "CHANGES_REQUESTED";
  reviewed_at: string;
  teacher_comment: string;
  changes_requested: string[];
  correction: null | {
    field: string;
    previous_value: string;
    corrected_value: string;
  };
  linked_receipt_digest: string;
  sidecar_digest: string;
};

export type GradeVerificationV015 = {
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  decision_id: string;
  recomputed_total: string;
  recomputed_letter_grade: string;
};

function receiptCore(receipt: GradeReceiptV015): Omit<GradeReceiptV015, "receipt_digest"> {
  const { receipt_digest: _receiptDigest, ...core } = receipt;
  return core;
}

function sidecarCore(sidecar: HumanReviewSidecarV015): Omit<HumanReviewSidecarV015, "sidecar_digest"> {
  const { sidecar_digest: _sidecarDigest, ...core } = sidecar;
  return core;
}

function courseInputFromReceipt(receipt: GradeReceiptV015, rule: TeacherRuleDocumentV015): GradeLedgerInput {
  return {
    course_rule: {
      course_id: rule.course_id,
      title: rule.grading_context || rule.assignment_id || rule.course_id,
      version: rule.policy_version,
      components: rule.grading_items.map((item) => ({
        id: item.item_id,
        name: item.name,
        weight: item.weight,
        required: true
      })),
      grade_scale: {
        pass_threshold: rule.grading_thresholds.pass,
        letter_boundaries: rule.letter_grade_policy
      }
    },
    scores: receipt.input_scores.map((score) => ({
      student_id: receipt.student_ref,
      component_id: score.item_id,
      raw_score: score.raw_score,
      max_score: score.max_score
    })),
    final_grades: []
  };
}

export function teacherRuleDigestV015(rule: TeacherRuleDocumentV015): string {
  return digest("TEACHER_RULE_V015", rule);
}

export function gradeReceiptDigestV015(receipt: GradeReceiptV015): string {
  return digest("GRADE_RECEIPT_V015", receiptCore(receipt));
}

export function sidecarDigestV015(sidecar: HumanReviewSidecarV015): string {
  return digest("HUMAN_REVIEW_SIDECAR_V015", sidecarCore(sidecar));
}

export function buildGradeReceiptV015(args: {
  decisionId: string;
  studentId: string;
  teacherRuleRef: string;
  rule: TeacherRuleDocumentV015;
  inputScores: PortableInputScoreV015[];
  facts: RuleFact[];
  generatedAt: string;
  sidecarRef?: string;
}): GradeReceiptV015 {
  const draft = {
    receipt_type: "grade_ledger" as const,
    schema_version: "0.1.5" as const,
    decision_id: args.decisionId,
    course_ref: args.rule.course_id,
    student_ref: args.studentId,
    teacher_rule_ref: args.teacherRuleRef,
    input_scores: args.inputScores,
    rule_facts: args.facts,
    computed_total: "",
    computed_letter_grade: "",
    rule_digest: teacherRuleDigestV015(args.rule),
    receipt_digest: "",
    generated_at: args.generatedAt,
    rule_trace: {} as RuleTrace,
    human_review_sidecar_ref: args.sidecarRef
  };
  const input = courseInputFromReceipt(draft, args.rule);
  const trace = buildRuleTraceV015(input, args.rule.operational_rules, args.facts, args.studentId);
  const receipt: GradeReceiptV015 = {
    ...draft,
    computed_total: trace.final_score_before_letter,
    computed_letter_grade: trace.final_letter_grade,
    rule_trace: trace
  };
  receipt.receipt_digest = gradeReceiptDigestV015(receipt);
  return receipt;
}

export function buildHumanReviewSidecarV015(
  values: Omit<HumanReviewSidecarV015, "sidecar_digest">
): HumanReviewSidecarV015 {
  const sidecar: HumanReviewSidecarV015 = { ...values, sidecar_digest: "" };
  sidecar.sidecar_digest = sidecarDigestV015(sidecar);
  return sidecar;
}

export function verifyGradeReceiptV015(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar?: HumanReviewSidecarV015
): GradeVerificationV015 {
  const failCodes: string[] = [];
  const expectedReceiptDigest = gradeReceiptDigestV015(receipt);
  if (receipt.receipt_digest !== expectedReceiptDigest) failCodes.push("FAIL_RECEIPT_DIGEST_MISMATCH");
  if (receipt.rule_digest !== teacherRuleDigestV015(rule)) failCodes.push("FAIL_RULE_DIGEST_MISMATCH");

  let recomputedTotal = "UNAVAILABLE";
  let recomputedLetterGrade = "UNAVAILABLE";
  try {
    const input = courseInputFromReceipt(receipt, rule);
    const trace = buildRuleTraceV015(input, rule.operational_rules, receipt.rule_facts, receipt.student_ref);
    recomputedTotal = trace.final_score_before_letter;
    recomputedLetterGrade = trace.final_letter_grade;
    if (receipt.computed_total !== recomputedTotal) failCodes.push("FAIL_TOTAL_MISMATCH");
    if (receipt.computed_letter_grade !== recomputedLetterGrade) failCodes.push("FAIL_LETTER_GRADE_MISMATCH");
  } catch {
    failCodes.push("FAIL_TOTAL_RECOMPUTATION");
  }

  if (receipt.human_review_sidecar_ref) {
    if (!sidecar) {
      failCodes.push("FAIL_REVIEW_SIDECAR_MISSING");
    } else {
      if (sidecar.decision_id !== receipt.decision_id) failCodes.push("FAIL_REVIEW_DECISION_LINK_MISMATCH");
      if (sidecar.linked_receipt_digest !== receipt.receipt_digest) {
        failCodes.push("FAIL_REVIEW_RECEIPT_LINK_MISMATCH");
      }
      if (sidecar.sidecar_digest !== sidecarDigestV015(sidecar)) {
        failCodes.push("FAIL_SIDECAR_DIGEST_MISMATCH");
      }
    }
  } else if (sidecar) {
    failCodes.push("FAIL_UNEXPECTED_REVIEW_SIDECAR");
  }

  return {
    result: failCodes.length === 0 ? "MATCH" : "MISMATCH",
    fail_codes: Array.from(new Set(failCodes)),
    decision_id: receipt.decision_id,
    recomputed_total: recomputedTotal,
    recomputed_letter_grade: recomputedLetterGrade
  };
}
