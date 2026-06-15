import { readFileSync } from "fs";
import {
  buildGradeReceiptV015,
  buildHumanReviewSidecarV015,
  verifyGradeReceiptV015,
  type GradeReceiptV015,
  type HumanReviewSidecarV015,
  type TeacherRuleDocumentV015,
} from "../../shared/gradeLedgerDemoV015";
import type { RuleApplication, RuleFact } from "../../shared/teacherRulesV015";
import {
  STATUS_ANNOTATIONS,
  VERIFICATION_STATUS,
} from "../../shared/receiptReaderCopyV01";

export const TEACHER_RULE_PATH = "data/grade-ledger-v0-1-5/teacher-rule.json";

export type TeacherConsoleInput = {
  course_id: string;
  assignment_id: string;
  student_id: string;
  scores: {
    content: { raw_score: number; max_score: number };
    structure: { raw_score: number; max_score: number };
    expression: { raw_score: number; max_score: number };
    submission: { raw_score: number; max_score: number };
  };
  late_days: number;
  manual_adjustment: number;
  teacher_comment: string;
  reviewer_ref: string;
};

export type TeacherConsoleResult = {
  rule: TeacherRuleDocumentV015;
  receipt: GradeReceiptV015;
  sidecar: HumanReviewSidecarV015;
  verification: ReturnType<typeof verifyGradeReceiptV015>;
  verification_copy: {
    label: string;
    annotation: string;
  };
  student_summary: string;
  summary: {
    base_score: string;
    late_penalty: string;
    manual_adjustment: string;
    final_total: string;
    letter_grade: string;
    teacher_review_status: HumanReviewSidecarV015["review_status"];
  };
};

export const defaultTeacherConsoleInput: TeacherConsoleInput = {
  course_id: "WRITING101",
  assignment_id: "SHORT-ESSAY-001",
  student_id: "STUDENT_B",
  scores: {
    content: { raw_score: 30, max_score: 40 },
    structure: { raw_score: 15, max_score: 20 },
    expression: { raw_score: 15, max_score: 20 },
    submission: { raw_score: 20, max_score: 20 },
  },
  late_days: 2,
  manual_adjustment: 3,
  teacher_comment:
    "Teacher adjustment recognizes a strong revision completed during review.",
  reviewer_ref: "TEACHER-WRITING101",
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function requireText(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${field} is required.`);
  return trimmed;
}

function requireFinite(value: number, field: string): number {
  if (!Number.isFinite(value))
    throw new Error(`${field} must be a finite number.`);
  return value;
}

function validateInput(input: TeacherConsoleInput): void {
  requireText(input.course_id, "course_id");
  requireText(input.assignment_id, "assignment_id");
  requireText(input.student_id, "student_id");
  requireText(input.teacher_comment, "teacher_comment");
  requireText(input.reviewer_ref, "reviewer_ref");
  requireFinite(input.late_days, "late_days");
  requireFinite(input.manual_adjustment, "manual_adjustment");
  if (input.late_days < 0) throw new Error("late_days must be 0 or greater.");

  for (const [itemId, score] of Object.entries(input.scores)) {
    requireFinite(score.raw_score, `${itemId} raw score`);
    requireFinite(score.max_score, `${itemId} max score`);
    if (score.max_score <= 0)
      throw new Error(`${itemId} max score must be greater than 0.`);
    if (score.raw_score < 0 || score.raw_score > score.max_score) {
      throw new Error(
        `${itemId} raw score must be between 0 and its max score.`
      );
    }
  }
}

function applicationDelta(
  applications: RuleApplication[],
  ruleType: RuleApplication["rule_type"]
): string {
  return (
    applications.find(application => application.rule_type === ruleType)
      ?.delta || "0.00"
  );
}

export function buildStudentSummaryV017(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar: HumanReviewSidecarV015
): string {
  const itemLines = receipt.input_scores.map(score => {
    const item = rule.grading_items.find(
      candidate => candidate.item_id === score.item_id
    );
    const weight = item?.weight ?? 0;
    const contribution = (score.raw_score / score.max_score) * weight;
    return `- ${score.item_name}: ${score.raw_score}/${score.max_score} x ${weight}% = ${contribution.toFixed(2)} points`;
  });
  const adjustmentLines = receipt.rule_trace.rule_applications
    .filter(
      application =>
        application.rule_type === "late_penalty" ||
        application.rule_type === "manual_adjustment"
    )
    .map(
      application =>
        `- ${application.rule_id} ${application.rule_type}: ${application.delta || "0.00"} points`
    );

  return (
    [
      "Novara Grade Ledger 学生向け説明",
      "",
      `学生: ${receipt.student_ref}`,
      `授業 / 課題: ${rule.course_id} / ${rule.assignment_id || rule.grading_context || "-"}`,
      `適用ルール: ${rule.policy_version}`,
      "",
      "計算過程:",
      ...itemLines,
      `- 基礎点: ${receipt.rule_trace.base_score}`,
      ...adjustmentLines,
      `- 最終得点: ${receipt.computed_total}`,
      `評価: ${receipt.computed_letter_grade}`,
      "",
      `先生による確認: ${sidecar.review_status}`,
      `先生からのコメント: ${sidecar.teacher_comment}`,
      "",
      "これは計算記録です。証明書ではありません。",
      "Novaraは成績の正しさ・公平性を保証しません。計算過程と改ざん検知情報を記録します。",
    ].join("\n") + "\n"
  );
}

export function readTeacherRule(): TeacherRuleDocumentV015 {
  return JSON.parse(
    readFileSync(TEACHER_RULE_PATH, "utf8")
  ) as TeacherRuleDocumentV015;
}

export function buildTeacherConsoleResult(
  input: TeacherConsoleInput
): TeacherConsoleResult {
  validateInput(input);
  const rule = clone(readTeacherRule());
  rule.course_id = requireText(input.course_id, "course_id");
  rule.assignment_id = requireText(input.assignment_id, "assignment_id");
  const studentId = requireText(input.student_id, "student_id");
  const generatedAt = rule.created_at;
  const decisionId = `GRADE-${rule.course_id}-${rule.assignment_id}-${studentId}`;
  const sidecarRef = `review-sidecars/${studentId}.json`;
  const facts: RuleFact[] = [
    {
      student_id: studentId,
      rule_id: "R2",
      fact_name: "days_late",
      fact_value: input.late_days,
    },
    {
      student_id: studentId,
      rule_id: "R3",
      fact_name: "manual_adjustment_points",
      fact_value: input.manual_adjustment,
      teacher_reason: requireText(input.teacher_comment, "teacher_comment"),
    },
  ];
  const receipt = buildGradeReceiptV015({
    decisionId,
    studentId,
    teacherRuleRef: TEACHER_RULE_PATH,
    rule,
    inputScores: rule.grading_items.map(item => ({
      item_id: item.item_id,
      item_name: item.name,
      raw_score:
        input.scores[item.item_id as keyof TeacherConsoleInput["scores"]]
          .raw_score,
      max_score:
        input.scores[item.item_id as keyof TeacherConsoleInput["scores"]]
          .max_score,
    })),
    facts,
    generatedAt,
    sidecarRef,
  });
  const manualApplication = receipt.rule_trace.rule_applications.find(
    application => application.rule_type === "manual_adjustment"
  );
  const reviewStatus =
    input.manual_adjustment === 0 ? "REVIEWED_NO_CHANGE" : "REVIEWED_CHANGED";
  const sidecar = buildHumanReviewSidecarV015({
    sidecar_type: "grade_ledger_human_review",
    schema_version: "0.1.5",
    review_id: `REVIEW-${decisionId}`,
    decision_id: decisionId,
    reviewer_ref: requireText(input.reviewer_ref, "reviewer_ref"),
    review_status: reviewStatus,
    reviewed_at: generatedAt,
    teacher_comment: requireText(input.teacher_comment, "teacher_comment"),
    changes_requested: [],
    correction:
      input.manual_adjustment === 0 || !manualApplication
        ? null
        : {
            field: "computed_total",
            previous_value: manualApplication.before_score,
            corrected_value: manualApplication.after_score,
          },
    linked_receipt_digest: receipt.receipt_digest,
  });
  const verification = verifyGradeReceiptV015(receipt, rule, sidecar);

  return {
    rule,
    receipt,
    sidecar,
    verification,
    verification_copy: {
      label: VERIFICATION_STATUS[verification.result],
      annotation:
        verification.result === "MATCH"
          ? STATUS_ANNOTATIONS.RULE_MATCHED
          : STATUS_ANNOTATIONS.RULE_MISMATCH,
    },
    student_summary: buildStudentSummaryV017(receipt, rule, sidecar),
    summary: {
      base_score: receipt.rule_trace.base_score,
      late_penalty: applicationDelta(
        receipt.rule_trace.rule_applications,
        "late_penalty"
      ),
      manual_adjustment: applicationDelta(
        receipt.rule_trace.rule_applications,
        "manual_adjustment"
      ),
      final_total: receipt.computed_total,
      letter_grade: receipt.computed_letter_grade,
      teacher_review_status: reviewStatus,
    },
  };
}

export function verifyTeacherConsoleArtifacts(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar: HumanReviewSidecarV015
) {
  return verifyGradeReceiptV015(receipt, rule, sidecar);
}
