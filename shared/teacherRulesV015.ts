import { readFileSync } from "fs";
import type { GradeLedgerInput, GradeLedgerReceipt, GradeScale, ScoreEvent } from "./gradeLedgerEngine";

export type TeacherRuleType =
  | "min_required"
  | "late_penalty"
  | "pass_threshold"
  | "manual_adjustment";

export type TeacherRule = {
  rule_id: string;
  rule_type: TeacherRuleType;
  component_name?: string;
  threshold?: number;
  value?: number;
  requires_review: boolean;
  teacher_reason: string;
};

export type RuleFact = {
  student_id: string;
  rule_id: string;
  fact_name: string;
  fact_value: number;
  teacher_reason?: string;
};

export type RuleApplication = {
  rule_id: string;
  rule_type: TeacherRuleType | "base_weighted_sum" | "final_letter_grade";
  before_score: string;
  delta?: string;
  verdict?: "PASS" | "FAIL" | "RECORDED";
  after_score: string;
  evidence_fact_used?: {
    fact_name: string;
    fact_value: string;
  };
  requires_review: boolean;
  review_required_reason?: "manual_adjustment" | "min_required";
  teacher_judgment: boolean;
  teacher_reason?: string;
};

export type RuleTrace = {
  trace_type: "NOVARA_GRADE_RULE_TRACE_V0_1_5";
  base_score: string;
  rule_applications: RuleApplication[];
  final_score_before_letter: string;
  final_letter_grade: string;
  final_pass_status: "PASS" | "FAIL";
};

export type GradeLedgerReceiptV015 = Omit<GradeLedgerReceipt, "schema_version"> & {
  schema_version: "0.1.5";
  rule_trace: RuleTrace;
  rule_trace_digest: string;
};

type CsvRow = {
  __rowNumber: number;
  [key: string]: string | number;
};

type RulesCsvRow = {
  rule_id: string;
  rule_type: string;
  component_name?: string;
  threshold?: string;
  value?: string;
  requires_review?: string;
  teacher_reason: string;
};

type RuleFactsCsvRow = {
  student_id: string;
  rule_id: string;
  fact_name: string;
  fact_value: string;
  teacher_reason?: string;
};

export type TeacherRulesV015Input = {
  rules: TeacherRule[];
  facts: RuleFact[];
};

const RULE_ORDER: TeacherRuleType[] = [
  "min_required",
  "late_penalty",
  "manual_adjustment",
  "pass_threshold"
];

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function formatScore(value: number): string {
  return round2(value).toFixed(2);
}

function letterGrade(total: number, scale: GradeScale): string {
  if (total >= scale.letter_boundaries.A) return "A";
  if (total >= scale.letter_boundaries.B) return "B";
  if (total >= scale.letter_boundaries.C) return "C";
  if (total >= scale.letter_boundaries.D) return "D";
  return "F";
}

function passStatus(total: number, threshold: number): "PASS" | "FAIL" {
  return total >= threshold ? "PASS" : "FAIL";
}

function studentScores(input: GradeLedgerInput, studentId: string): ScoreEvent[] {
  return input.scores.filter((score) => score.student_id === studentId);
}

function computeWeightedSum(input: GradeLedgerInput, studentId: string): number {
  let total = 0;
  const scores = studentScores(input, studentId);

  for (const component of input.course_rule.components) {
    const related = scores.filter((score) => score.component_id === component.id);
    const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
    const max = related.reduce((sum, score) => sum + score.max_score, 0);
    total += max === 0 ? 0 : (raw / max) * component.weight;
  }

  return round2(total);
}

function componentPercentage(input: GradeLedgerInput, studentId: string, componentName: string, ruleId: string): number {
  const component = input.course_rule.components.find((candidate) => candidate.name === componentName);

  if (!component) {
    throw new Error(
      `Rule ${ruleId} targets component ${componentName}, but course_rule.components does not include that component_name.`
    );
  }

  const related = studentScores(input, studentId).filter((score) => score.component_id === component.id);
  const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
  const max = related.reduce((sum, score) => sum + score.max_score, 0);

  return round2(max === 0 ? 0 : (raw / max) * 100);
}

function findFact(facts: RuleFact[], studentId: string, rule: TeacherRule, factName: string): RuleFact {
  const fact = facts.find(
    (candidate) =>
      candidate.student_id === studentId && candidate.rule_id === rule.rule_id && candidate.fact_name === factName
  );

  if (!fact) {
    throw new Error(
      `Missing ${factName} fact for student ${studentId} and rule ${rule.rule_id}. Add a rule_facts.csv row before applying ${rule.rule_type}.`
    );
  }

  return fact;
}

function rulesInTraceOrder(rules: TeacherRule[]): TeacherRule[] {
  return [...rules].sort((a, b) => RULE_ORDER.indexOf(a.rule_type) - RULE_ORDER.indexOf(b.rule_type));
}

export function buildRuleTraceV015(
  input: GradeLedgerInput,
  rules: TeacherRule[],
  facts: RuleFact[],
  studentId: string
): RuleTrace {
  const applications: RuleApplication[] = [];
  const baseScore = computeWeightedSum(input, studentId);
  let currentScore = baseScore;
  let finalPassStatus: "PASS" | "FAIL" = passStatus(baseScore, input.course_rule.grade_scale.pass_threshold);

  applications.push({
    rule_id: "base_weighted_sum",
    rule_type: "base_weighted_sum",
    before_score: "0.00",
    delta: formatScore(baseScore),
    verdict: "RECORDED",
    after_score: formatScore(baseScore),
    requires_review: false,
    teacher_judgment: false
  });

  for (const rule of rulesInTraceOrder(rules)) {
    if (rule.rule_type === "min_required") {
      if (!rule.component_name || rule.threshold === undefined) {
        throw new Error(`Rule ${rule.rule_id} is missing component_name or threshold for min_required.`);
      }

      const percentage = componentPercentage(input, studentId, rule.component_name, rule.rule_id);
      const verdict = percentage >= rule.threshold ? "PASS" : "FAIL";

      applications.push({
        rule_id: rule.rule_id,
        rule_type: rule.rule_type,
        before_score: formatScore(currentScore),
        verdict,
        after_score: formatScore(currentScore),
        requires_review: verdict === "FAIL",
        review_required_reason: verdict === "FAIL" ? "min_required" : undefined,
        teacher_judgment: false,
        teacher_reason: rule.teacher_reason
      });
      continue;
    }

    if (rule.rule_type === "late_penalty") {
      if (rule.value === undefined) {
        throw new Error(`Rule ${rule.rule_id} is missing value for late_penalty.`);
      }

      const fact = findFact(facts, studentId, rule, "days_late");
      const before = currentScore;
      const delta = -(fact.fact_value * rule.value);
      currentScore = round2(currentScore + delta);

      applications.push({
        rule_id: rule.rule_id,
        rule_type: rule.rule_type,
        before_score: formatScore(before),
        delta: formatScore(delta),
        after_score: formatScore(currentScore),
        evidence_fact_used: {
          fact_name: fact.fact_name,
          fact_value: formatScore(fact.fact_value)
        },
        requires_review: rule.requires_review,
        teacher_judgment: false,
        teacher_reason: rule.teacher_reason
      });
      continue;
    }

    if (rule.rule_type === "manual_adjustment") {
      const fact = findFact(facts, studentId, rule, "manual_adjustment_points");

      if (!fact.teacher_reason) {
        throw new Error(
          `Missing teacher_reason for student ${studentId} and rule ${rule.rule_id}. Add teacher_reason before applying manual_adjustment.`
        );
      }

      const before = currentScore;
      const delta = fact.fact_value;
      currentScore = round2(currentScore + delta);

      applications.push({
        rule_id: rule.rule_id,
        rule_type: rule.rule_type,
        before_score: formatScore(before),
        delta: formatScore(delta),
        after_score: formatScore(currentScore),
        evidence_fact_used: {
          fact_name: fact.fact_name,
          fact_value: formatScore(fact.fact_value)
        },
        requires_review: true,
        review_required_reason: "manual_adjustment",
        teacher_judgment: true,
        teacher_reason: fact.teacher_reason
      });
      continue;
    }

    if (rule.threshold === undefined) {
      throw new Error(`Rule ${rule.rule_id} is missing threshold for pass_threshold.`);
    }

    finalPassStatus = passStatus(currentScore, rule.threshold);

    applications.push({
      rule_id: rule.rule_id,
      rule_type: rule.rule_type,
      before_score: formatScore(currentScore),
      verdict: finalPassStatus,
      after_score: formatScore(currentScore),
      requires_review: rule.requires_review,
      teacher_judgment: false,
      teacher_reason: rule.teacher_reason
    });
  }

  const finalLetterGrade = letterGrade(currentScore, input.course_rule.grade_scale);

  applications.push({
    rule_id: "final_letter_grade",
    rule_type: "final_letter_grade",
    before_score: formatScore(currentScore),
    verdict: "RECORDED",
    after_score: formatScore(currentScore),
    requires_review: false,
    teacher_judgment: false
  });

  return {
    trace_type: "NOVARA_GRADE_RULE_TRACE_V0_1_5",
    base_score: formatScore(baseScore),
    rule_applications: applications,
    final_score_before_letter: formatScore(currentScore),
    final_letter_grade: finalLetterGrade,
    final_pass_status: finalPassStatus
  };
}

function parseCsv(text: string, sourceName: string): CsvRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        value += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(value);
      value = "";
    } else if (char === "\n") {
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else if (char !== "\r") {
      value += char;
    }
  }

  if (value.length > 0 || row.length > 0) {
    row.push(value);
    rows.push(row);
  }

  if (inQuotes) {
    throw new Error(`${sourceName}: a quoted value is missing its closing quote.`);
  }

  const nonEmptyRows = rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
  const headers = nonEmptyRows.shift();

  if (!headers) {
    throw new Error(`${sourceName}: the CSV must include a header row.`);
  }

  return nonEmptyRows.map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error(`${sourceName} row ${index + 2}: expected ${headers.length} columns but found ${cells.length}.`);
    }

    return {
      ...Object.fromEntries(headers.map((header, cellIndex) => [header.trim(), cells[cellIndex].trim()])),
      __rowNumber: index + 2
    };
  });
}

function ensureColumns(sourceName: string, rows: CsvRow[], requiredColumns: string[]): void {
  const first = rows[0];

  for (const column of requiredColumns) {
    if (!(column in first)) {
      throw new Error(`${sourceName}: required column ${column} is missing.`);
    }
  }
}

function requireValue(row: CsvRow, field: string, sourceName: string): string {
  const value = row[field];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} is missing.`);
  }

  return value.trim();
}

function optionalValue(row: CsvRow, field: string): string | undefined {
  const value = row[field];

  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function parseNumber(row: CsvRow, field: string, sourceName: string): number {
  const raw = requireValue(row, field, sourceName);
  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} must be a number.`);
  }

  return value;
}

function parseOptionalNumber(row: CsvRow, field: string, sourceName: string): number | undefined {
  const raw = optionalValue(row, field);

  if (raw === undefined) {
    return undefined;
  }

  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} must be a number.`);
  }

  return value;
}

function parseRequiresReview(row: CsvRow, sourceName: string, defaultValue: boolean): boolean {
  const raw = optionalValue(row, "requires_review");

  if (raw === undefined) {
    return defaultValue;
  }

  const normalized = raw.toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;

  throw new Error(`${sourceName} row ${row.__rowNumber}: requires_review must be true or false.`);
}

function assertEmpty(row: CsvRow, field: string, sourceName: string, ruleType: TeacherRuleType): void {
  if (optionalValue(row, field) !== undefined) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} must be empty for ${ruleType}.`);
  }
}

function parseTeacherRule(row: CsvRow, sourceName: string): TeacherRule {
  const ruleId = requireValue(row, "rule_id", sourceName);
  const rawRuleType = requireValue(row, "rule_type", sourceName);

  if (!RULE_ORDER.includes(rawRuleType as TeacherRuleType)) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: rule_type must be one of min_required, late_penalty, pass_threshold, manual_adjustment.`);
  }

  const ruleType = rawRuleType as TeacherRuleType;
  const teacherReason = requireValue(row, "teacher_reason", sourceName);

  if (ruleType === "min_required") {
    assertEmpty(row, "value", sourceName, ruleType);
    const threshold = parseNumber(row, "threshold", sourceName);
    if (threshold < 0 || threshold > 100) {
      throw new Error(`${sourceName} row ${row.__rowNumber}: threshold must be between 0 and 100 for min_required.`);
    }

    return {
      rule_id: ruleId,
      rule_type: ruleType,
      component_name: requireValue(row, "component_name", sourceName),
      threshold,
      requires_review: parseRequiresReview(row, sourceName, true),
      teacher_reason: teacherReason
    };
  }

  if (ruleType === "late_penalty") {
    assertEmpty(row, "component_name", sourceName, ruleType);
    assertEmpty(row, "threshold", sourceName, ruleType);
    const value = parseNumber(row, "value", sourceName);
    if (value < 0) {
      throw new Error(`${sourceName} row ${row.__rowNumber}: value must be 0 or greater for late_penalty.`);
    }

    return {
      rule_id: ruleId,
      rule_type: ruleType,
      value,
      requires_review: parseRequiresReview(row, sourceName, false),
      teacher_reason: teacherReason
    };
  }

  if (ruleType === "pass_threshold") {
    assertEmpty(row, "component_name", sourceName, ruleType);
    assertEmpty(row, "value", sourceName, ruleType);
    const threshold = parseNumber(row, "threshold", sourceName);
    if (threshold < 0 || threshold > 100) {
      throw new Error(`${sourceName} row ${row.__rowNumber}: threshold must be between 0 and 100 for pass_threshold.`);
    }

    return {
      rule_id: ruleId,
      rule_type: ruleType,
      threshold,
      requires_review: parseRequiresReview(row, sourceName, false),
      teacher_reason: teacherReason
    };
  }

  assertEmpty(row, "component_name", sourceName, ruleType);
  assertEmpty(row, "threshold", sourceName, ruleType);
  assertEmpty(row, "value", sourceName, ruleType);
  const requiresReview = parseRequiresReview(row, sourceName, true);

  if (!requiresReview) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: manual_adjustment must require review.`);
  }

  return {
    rule_id: ruleId,
    rule_type: ruleType,
    requires_review: true,
    teacher_reason: teacherReason
  };
}

export function parseTeacherRulesCsvV015(text: string, sourceName = "rules.csv"): TeacherRule[] {
  const rows = parseCsv(text, sourceName);

  if (rows.length === 0) {
    throw new Error(`${sourceName}: add at least one rule row.`);
  }

  ensureColumns(sourceName, rows, [
    "rule_id",
    "rule_type",
    "component_name",
    "threshold",
    "value",
    "requires_review",
    "teacher_reason"
  ]);

  const rules = rows.map((row) => parseTeacherRule(row, sourceName));
  const ids = new Set<string>();

  for (const rule of rules) {
    if (ids.has(rule.rule_id)) {
      throw new Error(`${sourceName}: duplicate rule_id ${rule.rule_id}.`);
    }
    ids.add(rule.rule_id);
  }

  return rules.sort((a, b) => RULE_ORDER.indexOf(a.rule_type) - RULE_ORDER.indexOf(b.rule_type));
}

function expectedFactName(ruleType: TeacherRuleType): string | null {
  if (ruleType === "late_penalty") return "days_late";
  if (ruleType === "manual_adjustment") return "manual_adjustment_points";
  return null;
}

function parseRuleFact(row: CsvRow, sourceName: string, ruleById: Map<string, TeacherRule>): RuleFact {
  const studentId = requireValue(row, "student_id", sourceName);
  const ruleId = requireValue(row, "rule_id", sourceName);
  const rule = ruleById.get(ruleId);

  if (!rule) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: rule_id ${ruleId} does not exist in rules.csv.`);
  }

  const factName = requireValue(row, "fact_name", sourceName);
  const expectedName = expectedFactName(rule.rule_type);

  if (!expectedName) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${rule.rule_type} does not use rule_facts.csv rows.`);
  }

  if (factName !== expectedName) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: fact_name for ${rule.rule_type} must be ${expectedName}.`);
  }

  const factValue = parseNumber(row, "fact_value", sourceName);

  if (rule.rule_type === "late_penalty" && factValue < 0) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: days_late must be 0 or greater.`);
  }

  const teacherReason = optionalValue(row, "teacher_reason");

  if (rule.rule_type === "manual_adjustment" && !teacherReason) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: teacher_reason is required for manual_adjustment.`);
  }

  return {
    student_id: studentId,
    rule_id: ruleId,
    fact_name: factName,
    fact_value: factValue,
    teacher_reason: teacherReason
  };
}

export function parseRuleFactsCsvV015(
  text: string,
  rules: TeacherRule[],
  sourceName = "rule_facts.csv"
): RuleFact[] {
  const rows = parseCsv(text, sourceName);

  if (rows.length === 0) {
    return [];
  }

  ensureColumns(sourceName, rows, [
    "student_id",
    "rule_id",
    "fact_name",
    "fact_value",
    "teacher_reason"
  ]);

  const ruleById = new Map(rules.map((rule) => [rule.rule_id, rule]));
  const facts = rows.map((row) => parseRuleFact(row, sourceName, ruleById));
  const keys = new Set<string>();

  for (const fact of facts) {
    const key = `${fact.student_id}\u0000${fact.rule_id}\u0000${fact.fact_name}`;
    if (keys.has(key)) {
      throw new Error(`${sourceName}: student ${fact.student_id} has more than one ${fact.fact_name} fact for rule ${fact.rule_id}.`);
    }
    keys.add(key);
  }

  return facts;
}

export function readTeacherRulesV015(
  rulesPath = "data/teacher-starter-kit/rules.csv",
  ruleFactsPath = "data/teacher-starter-kit/rule_facts.csv"
): TeacherRulesV015Input {
  const rules = parseTeacherRulesCsvV015(readFileSync(rulesPath, "utf8"), rulesPath);
  const facts = parseRuleFactsCsvV015(readFileSync(ruleFactsPath, "utf8"), rules, ruleFactsPath);

  return {
    rules,
    facts
  };
}
