import { readFileSync } from "fs";
import {
  buildGradeReceiptV015,
  buildHumanReviewSidecarV015,
  verifyGradeReceiptV015,
  type GradeReceiptV015,
  type HumanReviewSidecarV015,
  type TeacherRuleDocumentV015,
} from "../../shared/gradeLedgerDemoV015";
import type {
  RuleApplication,
  RuleFact,
  TeacherRule,
} from "../../shared/teacherRulesV015";

export const TEACHER_RULE_PATH = "data/grade-ledger-v0-1-5/teacher-rule.json";

export type PolicyProfile = {
  profile_id: string;
  owner_teacher_id: string;
  owner_teacher_display_name: string;
  academic_year: string;
  grade_year: string;
  department_name: string;
  department_id: string;
  class_group: string;
  class_label: string;
  course_id: string;
  course_name: string;
  subject_name: string;
  teacher_label: string;
  assignment_id: string;
  assignment_name: string;
  policy_version: string;
  created_at: string;
  grading_items: Array<{
    item_id: string;
    item_name: string;
    max_score: number;
    weight: number;
  }>;
  operational_rules: Array<{
    rule_id: string;
    rule_type: "late_penalty" | "manual_adjustment";
    parameters: Record<string, number | string | boolean>;
    teacher_reason: string;
  }>;
  grade_thresholds: Array<{ letter: string; min_score: number }>;
  attendance_rule: {
    total_classes: number;
    absence_threshold_ratio: number;
    action_when_exceeded:
      | "REVIEW_REQUIRED"
      | "EVALUATION_HOLD"
      | "CREDIT_AT_RISK";
  };
};

export type TeacherConsoleInput = {
  policy: PolicyProfile;
  student_ref: string;
  scores: Record<string, { raw_score: number; max_score: number }>;
  late_days: number;
  manual_adjustment: number;
  absent_classes: number;
  teacher_comment: string;
  reviewer_ref: string;
};

export type TeacherConsoleResult = {
  policy: PolicyProfile;
  rule: TeacherRuleDocumentV015;
  receipt: GradeReceiptV015;
  sidecar: HumanReviewSidecarV015;
  verification: ReturnType<typeof verifyGradeReceiptV015>;
  student_summary: string;
  attendance: {
    total_classes: number;
    absent_classes: number;
    absence_threshold_ratio: number;
    threshold_exceeded: boolean;
    action_when_exceeded: PolicyProfile["attendance_rule"]["action_when_exceeded"];
    teacher_review_required: boolean;
    message: string;
  };
  summary: {
    base_score: string;
    late_penalty: string;
    manual_adjustment: string;
    final_total: string;
    letter_grade: string;
    teacher_review_status: HumanReviewSidecarV015["review_status"];
  };
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${field} is required.`);
  return value.trim();
}

function requireFinite(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${field} must be a finite number.`);
  }
  return value;
}

function idPart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase();
}

export function autoGeneratePolicyIds(profile: Partial<PolicyProfile>): {
  profile_id: string;
  course_id: string;
  assignment_id: string;
} {
  const courseId =
    idPart(
      [
        profile.academic_year,
        profile.department_id || profile.department_name,
        profile.course_name,
      ]
        .filter(Boolean)
        .join("-")
    ) || "COURSE";
  const assignmentId =
    idPart(profile.assignment_name || "ASSIGNMENT") || "ASSIGNMENT";
  const profileId =
    idPart(
      [
        profile.owner_teacher_id,
        courseId,
        profile.class_group || profile.class_label,
        assignmentId,
        profile.policy_version,
      ]
        .filter(Boolean)
        .join("-")
    ) || `${courseId}-${assignmentId}`;
  return {
    profile_id: profileId,
    course_id: courseId,
    assignment_id: assignmentId,
  };
}

export function defaultPolicyProfile(): PolicyProfile {
  const rule = readTeacherRule();
  return {
    profile_id: "WRITING101-SHORT-ESSAY-001-0-1-5",
    owner_teacher_id: "TEACHER-WRITING101",
    owner_teacher_display_name: "Writing Teacher",
    academic_year: "2026",
    grade_year: "1",
    department_name: "Humanities",
    department_id: "HUM",
    class_group: "A",
    class_label: "Year 1 Class A",
    course_id: rule.course_id,
    course_name: "Academic Writing 101",
    subject_name: "Writing",
    teacher_label: rule.rule_author,
    assignment_id: rule.assignment_id || "SHORT-ESSAY-001",
    assignment_name: rule.grading_context || "Short Essay Assignment",
    policy_version: rule.policy_version,
    created_at: rule.created_at,
    grading_items: rule.grading_items.map(item => ({
      item_id: item.item_id,
      item_name: item.name,
      max_score: item.max_points,
      weight: item.weight,
    })),
    operational_rules: [
      {
        rule_id: "R2",
        rule_type: "late_penalty",
        parameters: { points_per_day: 2 },
        teacher_reason: "Late submissions lose 2 points per late day.",
      },
      {
        rule_id: "R3",
        rule_type: "manual_adjustment",
        parameters: { requires_review: true },
        teacher_reason:
          "Manual adjustment is allowed only as teacher judgment with review.",
      },
    ],
    grade_thresholds: Object.entries(rule.letter_grade_policy).map(
      ([letter, min_score]) => ({
        letter,
        min_score,
      })
    ),
    attendance_rule: {
      total_classes: 15,
      absence_threshold_ratio: 1 / 3,
      action_when_exceeded: "REVIEW_REQUIRED",
    },
  };
}

export const defaultTeacherConsoleInput: TeacherConsoleInput = {
  policy: defaultPolicyProfile(),
  student_ref: "STUDENT_B",
  scores: {
    content: { raw_score: 30, max_score: 40 },
    structure: { raw_score: 15, max_score: 20 },
    expression: { raw_score: 15, max_score: 20 },
    submission: { raw_score: 20, max_score: 20 },
  },
  late_days: 2,
  manual_adjustment: 3,
  absent_classes: 2,
  teacher_comment:
    "Teacher adjustment recognizes a strong revision completed during review.",
  reviewer_ref: "TEACHER-WRITING101",
};

export function validatePolicyProfile(profile: PolicyProfile): PolicyProfile {
  const value = clone(profile);
  value.owner_teacher_id = requireText(
    value.owner_teacher_id || value.teacher_label,
    "owner_teacher_id"
  );
  value.owner_teacher_display_name = requireText(
    value.owner_teacher_display_name || value.teacher_label,
    "owner_teacher_display_name"
  );
  value.academic_year = requireText(
    value.academic_year || "unspecified",
    "academic_year"
  );
  value.grade_year = requireText(
    value.grade_year || "unspecified",
    "grade_year"
  );
  value.department_name = requireText(
    value.department_name || "unspecified",
    "department_name"
  );
  value.department_id = requireText(
    value.department_id || value.department_name,
    "department_id"
  );
  value.class_group = requireText(
    value.class_group || "unspecified",
    "class_group"
  );
  value.class_label = requireText(
    value.class_label || value.class_group,
    "class_label"
  );
  value.course_name = requireText(value.course_name, "course_name");
  value.subject_name = requireText(value.subject_name, "subject_name");
  value.teacher_label = requireText(value.teacher_label, "teacher_label");
  value.assignment_name = requireText(value.assignment_name, "assignment_name");
  value.policy_version = requireText(value.policy_version, "policy_version");
  const generatedIds = autoGeneratePolicyIds(value);
  value.profile_id = requireText(
    value.profile_id || generatedIds.profile_id,
    "profile_id"
  );
  value.course_id = requireText(
    value.course_id || generatedIds.course_id,
    "course_id"
  );
  value.assignment_id = requireText(
    value.assignment_id || generatedIds.assignment_id,
    "assignment_id"
  );
  value.created_at = requireText(
    value.created_at || new Date().toISOString(),
    "created_at"
  );
  if (!Array.isArray(value.grading_items) || value.grading_items.length === 0) {
    throw new Error("At least one grading item is required.");
  }
  const itemIds = new Set<string>();
  let totalWeight = 0;
  value.grading_items = value.grading_items.map((item, index) => {
    item.item_id = requireText(item.item_id, `grading_items[${index}].item_id`);
    item.item_name = requireText(
      item.item_name,
      `grading_items[${index}].item_name`
    );
    item.max_score = requireFinite(
      item.max_score,
      `grading_items[${index}].max_score`
    );
    item.weight = requireFinite(item.weight, `grading_items[${index}].weight`);
    if (item.max_score <= 0 || item.weight <= 0)
      throw new Error("Item max scores and weights must be greater than 0.");
    if (itemIds.has(item.item_id))
      throw new Error(`Duplicate grading item: ${item.item_id}`);
    itemIds.add(item.item_id);
    totalWeight += item.weight;
    return item;
  });
  if (Math.abs(totalWeight - 100) > 0.001)
    throw new Error("Grading item weights must total 100.");
  if (
    !Array.isArray(value.grade_thresholds) ||
    value.grade_thresholds.length === 0
  ) {
    throw new Error("At least one grade threshold is required.");
  }
  const thresholdMap = new Map(
    value.grade_thresholds.map(entry => [
      entry.letter.toUpperCase(),
      entry.min_score,
    ])
  );
  for (const letter of ["A", "B", "C", "D", "F"]) {
    if (!thresholdMap.has(letter))
      throw new Error(`Grade threshold ${letter} is required.`);
  }
  value.grade_thresholds = value.grade_thresholds.map((entry, index) => ({
    letter: requireText(
      entry.letter,
      `grade_thresholds[${index}].letter`
    ).toUpperCase(),
    min_score: requireFinite(
      entry.min_score,
      `grade_thresholds[${index}].min_score`
    ),
  }));
  const normalizedThresholds = new Map(
    value.grade_thresholds.map(entry => [entry.letter, entry.min_score])
  );
  if (
    normalizedThresholds.get("A")! < normalizedThresholds.get("B")! ||
    normalizedThresholds.get("B")! < normalizedThresholds.get("C")! ||
    normalizedThresholds.get("C")! < normalizedThresholds.get("D")! ||
    normalizedThresholds.get("D")! < normalizedThresholds.get("F")!
  ) {
    throw new Error("Grade thresholds must descend from A through F.");
  }
  value.operational_rules = (value.operational_rules || []).map(
    (rule, index) => {
      rule.rule_id = requireText(
        rule.rule_id,
        `operational_rules[${index}].rule_id`
      );
      rule.teacher_reason = requireText(
        rule.teacher_reason,
        `operational_rules[${index}].teacher_reason`
      );
      if (
        rule.rule_type !== "late_penalty" &&
        rule.rule_type !== "manual_adjustment"
      ) {
        throw new Error(`Unsupported rule type: ${rule.rule_type}`);
      }
      if (!rule.parameters || typeof rule.parameters !== "object")
        rule.parameters = {};
      return rule;
    }
  );
  for (const ruleType of ["late_penalty", "manual_adjustment"] as const) {
    if (
      value.operational_rules.filter(rule => rule.rule_type === ruleType)
        .length !== 1
    ) {
      throw new Error(`Policy must define exactly one ${ruleType} rule.`);
    }
  }
  const latePenalty = value.operational_rules.find(
    rule => rule.rule_type === "late_penalty"
  )!;
  const pointsPerDay = Number(latePenalty.parameters.points_per_day);
  if (!Number.isFinite(pointsPerDay) || pointsPerDay < 0) {
    throw new Error("late_penalty points_per_day must be 0 or greater.");
  }
  value.attendance_rule = value.attendance_rule || {
    total_classes: 0,
    absence_threshold_ratio: 1 / 3,
    action_when_exceeded: "REVIEW_REQUIRED",
  };
  value.attendance_rule.total_classes = requireFinite(
    Number(value.attendance_rule.total_classes),
    "attendance_rule.total_classes"
  );
  value.attendance_rule.absence_threshold_ratio = requireFinite(
    Number(value.attendance_rule.absence_threshold_ratio),
    "attendance_rule.absence_threshold_ratio"
  );
  if (value.attendance_rule.total_classes < 0)
    throw new Error("total_classes must be 0 or greater.");
  if (
    value.attendance_rule.absence_threshold_ratio <= 0 ||
    value.attendance_rule.absence_threshold_ratio > 1
  )
    throw new Error(
      "absence_threshold_ratio must be greater than 0 and at most 1."
    );
  if (
    !["REVIEW_REQUIRED", "EVALUATION_HOLD", "CREDIT_AT_RISK"].includes(
      value.attendance_rule.action_when_exceeded
    )
  )
    throw new Error("Unsupported attendance action.");
  return value;
}

export function policyProfileToRule(
  profile: PolicyProfile
): TeacherRuleDocumentV015 {
  const policy = validatePolicyProfile(profile);
  const thresholds = Object.fromEntries(
    policy.grade_thresholds.map(entry => [entry.letter, entry.min_score])
  );
  const pass = Number(thresholds.D ?? thresholds.F ?? 0);
  const operationalRules: TeacherRule[] = policy.operational_rules.map(rule => {
    if (rule.rule_type === "late_penalty") {
      return {
        rule_id: rule.rule_id,
        rule_type: "late_penalty",
        value: requireFinite(
          Number(rule.parameters.points_per_day ?? 0),
          `${rule.rule_id}.points_per_day`
        ),
        requires_review: Boolean(rule.parameters.requires_review ?? false),
        teacher_reason: rule.teacher_reason,
      };
    }
    return {
      rule_id: rule.rule_id,
      rule_type: "manual_adjustment",
      requires_review: true,
      teacher_reason: rule.teacher_reason,
    };
  });
  operationalRules.push({
    rule_id: "profile_pass_threshold",
    rule_type: "pass_threshold",
    threshold: pass,
    requires_review: false,
    teacher_reason:
      "Pass threshold derived from the teacher-defined grade thresholds.",
  });
  return {
    course_id: policy.course_id,
    assignment_id: policy.assignment_id,
    grading_context: policy.assignment_name,
    grading_items: policy.grading_items.map(item => ({
      item_id: item.item_id,
      name: item.item_name,
      weight: item.weight,
      max_points: item.max_score,
    })),
    grading_thresholds: { pass },
    letter_grade_policy: {
      A: Number(thresholds.A),
      B: Number(thresholds.B),
      C: Number(thresholds.C),
      D: Number(thresholds.D),
      F: Number(thresholds.F),
    },
    operational_rules: operationalRules,
    rule_author: policy.teacher_label,
    teacher_id: policy.teacher_label,
    created_at: policy.created_at,
    policy_version: policy.policy_version,
  };
}

function validateInput(input: TeacherConsoleInput): PolicyProfile {
  const policy = validatePolicyProfile(input.policy);
  requireText(input.student_ref, "student_ref");
  requireText(input.teacher_comment, "teacher_comment");
  requireText(input.reviewer_ref, "reviewer_ref");
  requireFinite(input.late_days, "late_days");
  requireFinite(input.manual_adjustment, "manual_adjustment");
  const absentClasses = requireFinite(
    input.absent_classes ?? 0,
    "absent_classes"
  );
  if (input.late_days < 0) throw new Error("late_days must be 0 or greater.");
  if (absentClasses < 0)
    throw new Error("absent_classes must be 0 or greater.");
  if (
    policy.attendance_rule.total_classes > 0 &&
    absentClasses > policy.attendance_rule.total_classes
  )
    throw new Error("absent_classes cannot exceed total_classes.");
  for (const item of policy.grading_items) {
    const score = input.scores[item.item_id];
    if (!score) throw new Error(`Missing score for ${item.item_id}.`);
    requireFinite(score.raw_score, `${item.item_id} raw score`);
    requireFinite(score.max_score, `${item.item_id} max score`);
    if (
      score.max_score <= 0 ||
      score.raw_score < 0 ||
      score.raw_score > score.max_score
    ) {
      throw new Error(
        `${item.item_id} raw score must be between 0 and its max score.`
      );
    }
  }
  return policy;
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

export function buildStudentSummaryV018(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar: HumanReviewSidecarV015,
  policy: PolicyProfile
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
      "Novara Grade Ledger Student Summary",
      "",
      `Student: ${receipt.student_ref}`,
      `Course: ${policy.course_name} (${policy.course_id})`,
      `Subject: ${policy.subject_name}`,
      `Assignment: ${policy.assignment_name} (${policy.assignment_id})`,
      `Policy version: ${policy.policy_version}`,
      "",
      "Calculation:",
      ...itemLines,
      `- Base score: ${receipt.rule_trace.base_score}`,
      ...adjustmentLines,
      `- Final total: ${receipt.computed_total}`,
      `Letter grade: ${receipt.computed_letter_grade}`,
      "",
      `Teacher review: ${sidecar.review_status}`,
      `Teacher comment: ${sidecar.teacher_comment}`,
      "",
      "This is a calculation record, not a certificate.",
      "Novara does not define the grading policy. The teacher defines the policy. Novara records and verifies its application.",
    ].join("\n") + "\n"
  );
}

// Kept for compatibility with the v0.1.7 focused test import.
export function buildStudentSummaryV017(
  receipt: GradeReceiptV015,
  rule: TeacherRuleDocumentV015,
  sidecar: HumanReviewSidecarV015
): string {
  return buildStudentSummaryV018(
    receipt,
    rule,
    sidecar,
    defaultPolicyProfile()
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
  const policy = validateInput(input);
  const absentClasses = Number(input.absent_classes ?? 0);
  const rule = policyProfileToRule(policy);
  const studentId = requireText(input.student_ref, "student_ref");
  const generatedAt = new Date().toISOString();
  const decisionId = `GRADE-${rule.course_id}-${rule.assignment_id}-${studentId}-${generatedAt.replace(/[^0-9]/g, "")}`;
  const sidecarRef = `review-sidecars/${studentId}.json`;
  const lateRule = rule.operational_rules.find(
    candidate => candidate.rule_type === "late_penalty"
  );
  const manualRule = rule.operational_rules.find(
    candidate => candidate.rule_type === "manual_adjustment"
  );
  const facts: RuleFact[] = [];
  if (lateRule)
    facts.push({
      student_id: studentId,
      rule_id: lateRule.rule_id,
      fact_name: "days_late",
      fact_value: input.late_days,
    });
  if (manualRule)
    facts.push({
      student_id: studentId,
      rule_id: manualRule.rule_id,
      fact_name: "manual_adjustment_points",
      fact_value: input.manual_adjustment,
      teacher_reason: requireText(input.teacher_comment, "teacher_comment"),
    });
  const receipt = buildGradeReceiptV015({
    decisionId,
    studentId,
    teacherRuleRef: `teacher-console-store/policies/${policy.profile_id}.json`,
    rule,
    inputScores: policy.grading_items.map(item => ({
      item_id: item.item_id,
      item_name: item.item_name,
      raw_score: input.scores[item.item_id].raw_score,
      max_score: input.scores[item.item_id].max_score,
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
  const attendance = {
    total_classes: policy.attendance_rule.total_classes,
    absent_classes: absentClasses,
    absence_threshold_ratio: policy.attendance_rule.absence_threshold_ratio,
    threshold_exceeded:
      policy.attendance_rule.total_classes > 0 &&
      absentClasses / policy.attendance_rule.total_classes >
        policy.attendance_rule.absence_threshold_ratio,
    action_when_exceeded: policy.attendance_rule.action_when_exceeded,
    teacher_review_required: false,
    message: "",
  };
  attendance.teacher_review_required = attendance.threshold_exceeded;
  attendance.message = attendance.threshold_exceeded
    ? "欠席条件により先生確認が必要です。"
    : "欠席条件のしきい値以内です。";
  return {
    policy,
    rule,
    receipt,
    sidecar,
    verification,
    attendance,
    student_summary: buildStudentSummaryV018(receipt, rule, sidecar, policy),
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
