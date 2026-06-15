export type ExplanationCode =
  | "RULE_DROP_LOWEST_APPLIED"
  | "RULE_MIN_REQUIRED_RATIO_VIOLATED"
  | "INPUT_COMPONENT_SCORE_MISSING"
  | "INPUT_FINAL_RECORD_MISMATCH"
  | "CALC_WEIGHT_EFFECT"
  | "CALC_TOTAL_CHANGED"
  | "CALC_LETTER_CHANGED"
  | "RULE_ATTENDANCE_APPLIED"
  | "RULE_COMPONENT_APPLIED";

export type DiffExplanationKind =
  | "rule_applied"
  | "rule_violation"
  | "input_missing"
  | "input_mismatch"
  | "calculation_effect";

// Map code -> canonical kind. Use this to derive `kind` from code (don't let callers set kind arbitrarily).
export const CODE_TO_KIND: Record<ExplanationCode, DiffExplanationKind> = {
  RULE_DROP_LOWEST_APPLIED: "calculation_effect",
  RULE_MIN_REQUIRED_RATIO_VIOLATED: "rule_violation",
  INPUT_COMPONENT_SCORE_MISSING: "input_missing",
  INPUT_FINAL_RECORD_MISMATCH: "input_mismatch",
  CALC_WEIGHT_EFFECT: "calculation_effect",
  CALC_TOTAL_CHANGED: "calculation_effect",
  CALC_LETTER_CHANGED: "calculation_effect",
  RULE_ATTENDANCE_APPLIED: "rule_applied",
  RULE_COMPONENT_APPLIED: "rule_applied",
};
