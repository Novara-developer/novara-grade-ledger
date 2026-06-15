import {
  COPY_VALIDATION_RULES,
  FOOTER_FIXED,
  FORBIDDEN_COPY,
  HEADER_FIXED,
  HUMAN_REVIEW_LABELS,
  STATUS_ANNOTATIONS,
  UI_LABELS,
  VERIFICATION_STATUS,
} from "../shared/receiptReaderCopyV01";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function stringsFrom(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsFrom);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(stringsFrom);
  }
  return [];
}

const userFacingCopy = stringsFrom([
  UI_LABELS,
  VERIFICATION_STATUS,
  STATUS_ANNOTATIONS,
  HEADER_FIXED,
  FOOTER_FIXED,
  HUMAN_REVIEW_LABELS,
]);

for (const forbidden of FORBIDDEN_COPY) {
  assert(
    userFacingCopy.every((copy) => !copy.includes(forbidden)),
    `forbidden copy must not appear in user-facing labels: ${forbidden}`,
  );
}

assert(Boolean(STATUS_ANNOTATIONS.RULE_MATCHED), "RULE_MATCHED must have an annotation");
assert(Boolean(STATUS_ANNOTATIONS.RULE_MISMATCH), "RULE_MISMATCH must have an annotation");
assert("exists" in HUMAN_REVIEW_LABELS, "human review labels must include an exists state");
assert("none" in HUMAN_REVIEW_LABELS, "human review labels must include a none state");
assert(HEADER_FIXED.disclaimer.includes("計算記録"), "header must include 計算記録");
assert(
  HEADER_FIXED.disclaimer.includes("証明書ではありません"),
  "header must include 証明書ではありません",
);
assert(
  FOOTER_FIXED.includes("Novaraは成績の正しさ・公平性を保証しません"),
  "footer must disclaim correctness and fairness guarantees",
);
assert(
  VERIFICATION_STATUS.MATCH !== "MATCH" && VERIFICATION_STATUS.MISMATCH !== "MISMATCH",
  "internal MATCH/MISMATCH codes must not be visible labels",
);
assert(
  !("RULE_MISMATCHED" in STATUS_ANNOTATIONS),
  "use RULE_MISMATCH consistently, not RULE_MISMATCHED",
);
assert(
  COPY_VALIDATION_RULES.riskyCopySeverity === "REVIEW_WARNING",
  "risky patterns must be review warnings",
);

console.log("PASS: Receipt Reader UI Label Contract v0.1 copy checks passed");
