import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import {
  buildGradeLedgerReceipt,
  buildHumanReviewNote,
  verifyGradeLedgerReceipt,
  verifyHumanReviewNote,
  type ComponentRule,
  type FinalGradeRecord,
  type GradeLedgerInput,
  type GradeLedgerReceipt,
  type GradeScale,
  type HumanReviewNote,
  type HumanReviewNoteInput,
  type ScoreEvent
} from "../shared/gradeLedgerEngine";

type RubricRow = {
  course_id: string;
  title: string;
  version: string;
  component_id: string;
  component_name: string;
  weight: string;
  required: string;
  pass_threshold: string;
  A: string;
  B: string;
  C: string;
  D: string;
  F: string;
};

type ScoreRow = {
  student_id: string;
  component_id: string;
  raw_score: string;
  max_score: string;
  teacher_memo?: string;
};

type AssignmentRow = {
  course_id: string;
  title: string;
  version: string;
  student_id: string;
  component_name: string;
  component_weight?: string;
  raw_score: string;
  max_score: string;
  teacher_memo?: string;
};

type CsvRow<T> = T & {
  __rowNumber: number;
};

type WeightMode = "provided_by_assignment_csv" | "inferred_equal" | "provided_by_rubric_csv";

type StudentOutput = {
  rawStudentId: string;
  alias: string;
  receipt: GradeLedgerReceipt;
  reviewNote: HumanReviewNote;
  explanationText: string;
  receiptPath: string;
  reviewNotePath: string;
  explanationPath: string;
  demoReceiptPath: string;
  demoReviewNotePath: string;
  demoExplanationPath: string;
  japaneseMessage: string;
  traditionalChineseMessage: string;
};

export type TeacherStarterKitResult = {
  input: GradeLedgerInput;
  outputs: StudentOutput[];
  inputPath: string;
  demoPackPath: string;
  publicIndexPath: string;
  teacherReadyPath: string;
  teacherSummaryPath: string;
  japaneseMessagesPath: string;
  traditionalChineseMessagesPath: string;
  teacherReadyReadmePath: string;
  weightMode: WeightMode;
};

const DEFAULT_ASSIGNMENT_PATH = "data/teacher-starter-kit/assignment.csv";
const DEFAULT_RUBRIC_PATH = "data/teacher-starter-kit/rubric.csv";
const DEFAULT_SCORES_PATH = "data/teacher-starter-kit/scores.csv";
const DEFAULT_OUT_DIR = "out/teacher-starter-kit";
const DEFAULT_TEACHER_MEMO = "Teacher memo: no additional note provided.";

function parseCsv(text: string, sourceName: string): CsvRow<Record<string, string>>[] {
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

function readCsv<T extends Record<string, string>>(path: string): CsvRow<T>[] {
  return parseCsv(readFileSync(path, "utf8"), path) as CsvRow<T>[];
}

function required(value: string | undefined, label: string): string {
  if (!value || value.trim() === "") {
    throw new Error(`Missing required value: ${label}`);
  }

  return value.trim();
}

function parseFiniteNumber(value: string | undefined, label: string): number {
  const parsed = Number(required(value, label));

  if (!Number.isFinite(parsed)) {
    throw new Error(`Expected numeric value for ${label}`);
  }

  return parsed;
}

function parseRequiredBoolean(value: string | undefined, label: string): boolean {
  const normalized = required(value, label).toLowerCase();

  if (normalized === "true") return true;
  if (normalized === "false") return false;

  throw new Error(`Expected true or false for ${label}`);
}

function requireTeacherValue(row: CsvRow<Record<string, string>>, field: string, sourceName: string): string {
  const value = row[field];

  if (!value || value.trim() === "") {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} is missing.`);
  }

  return value.trim();
}

function parseTeacherNumber(row: CsvRow<Record<string, string>>, field: string, sourceName: string): number {
  const raw = requireTeacherValue(row, field, sourceName);
  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} must be a number.`);
  }

  return value;
}

function componentIdFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function standardGradeScale(): GradeScale {
  return {
    pass_threshold: 60,
    letter_boundaries: {
      A: 80,
      B: 70,
      C: 60,
      D: 50,
      F: 0
    }
  };
}

function buildCourseRule(rows: RubricRow[]): GradeLedgerInput["course_rule"] {
  if (rows.length === 0) {
    throw new Error("rubric.csv must contain at least one component row");
  }

  const first = rows[0];
  const courseId = required(first.course_id, "course_id");
  const title = required(first.title, "title");
  const version = required(first.version, "version");
  const gradeScale: GradeScale = {
    pass_threshold: parseFiniteNumber(first.pass_threshold, "pass_threshold"),
    letter_boundaries: {
      A: parseFiniteNumber(first.A, "A"),
      B: parseFiniteNumber(first.B, "B"),
      C: parseFiniteNumber(first.C, "C"),
      D: parseFiniteNumber(first.D, "D"),
      F: parseFiniteNumber(first.F, "F")
    }
  };

  const components = rows.map((row, index): ComponentRule => {
    if (required(row.course_id, `course_id row ${index + 2}`) !== courseId) {
      throw new Error("rubric.csv must describe exactly one course");
    }

    return {
      id: required(row.component_id, `component_id row ${index + 2}`),
      name: required(row.component_name, `component_name row ${index + 2}`),
      weight: parseFiniteNumber(row.weight, `weight row ${index + 2}`),
      required: parseRequiredBoolean(row.required, `required row ${index + 2}`)
    };
  });

  const componentIds = new Set<string>();
  for (const component of components) {
    if (componentIds.has(component.id)) {
      throw new Error(`Duplicate component_id in rubric.csv: ${component.id}`);
    }
    componentIds.add(component.id);
  }

  const weightTotal = components.reduce((sum, component) => sum + component.weight, 0);
  if (Number(weightTotal.toFixed(2)) !== 100) {
    throw new Error("rubric.csv component weights must sum to 100");
  }

  return {
    course_id: courseId,
    title,
    version,
    components,
    grade_scale: gradeScale
  };
}

function buildScores(rows: ScoreRow[], componentIds: Set<string>): ScoreEvent[] {
  if (rows.length === 0) {
    throw new Error("scores.csv must contain at least one score row");
  }

  return rows.map((row, index) => {
    const componentId = required(row.component_id, `component_id row ${index + 2}`);
    if (!componentIds.has(componentId)) {
      throw new Error(`scores.csv row ${index + 2} uses unknown component_id: ${componentId}`);
    }

    const rawScore = parseFiniteNumber(row.raw_score, `raw_score row ${index + 2}`);
    const maxScore = parseFiniteNumber(row.max_score, `max_score row ${index + 2}`);

    if (maxScore <= 0) {
      throw new Error(`max_score row ${index + 2} must be greater than zero`);
    }

    if (rawScore < 0 || rawScore > maxScore) {
      throw new Error(`raw_score row ${index + 2} must be between 0 and max_score`);
    }

    return {
      student_id: required(row.student_id, `student_id row ${index + 2}`),
      component_id: componentId,
      raw_score: rawScore,
      max_score: maxScore
    };
  });
}

function buildGradeLedgerInputFromAssignmentCsv(assignmentPath = DEFAULT_ASSIGNMENT_PATH): {
  input: GradeLedgerInput;
  teacherMemos: Map<string, string>;
  weightMode: WeightMode;
} {
  const rows = readCsv<AssignmentRow>(assignmentPath);

  if (rows.length === 0) {
    throw new Error(`${assignmentPath}: add at least one student score row.`);
  }

  const requiredFields = [
    "course_id",
    "title",
    "version",
    "student_id",
    "component_name",
    "raw_score",
    "max_score",
    "teacher_memo"
  ];

  for (const field of requiredFields) {
    if (!(field in rows[0])) {
      throw new Error(`${assignmentPath}: required column ${field} is missing.`);
    }
  }

  const hasWeightColumn = "component_weight" in rows[0];
  const first = rows[0];
  const courseId = requireTeacherValue(first, "course_id", assignmentPath);
  const title = requireTeacherValue(first, "title", assignmentPath);
  const version = requireTeacherValue(first, "version", assignmentPath);
  const componentNames: string[] = [];
  const componentIdByName = new Map<string, string>();
  const rawWeightByComponent = new Map<string, number>();
  const scorePairs = new Set<string>();
  const teacherMemos = new Map<string, string>();

  for (const row of rows) {
    if (requireTeacherValue(row, "course_id", assignmentPath) !== courseId) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same course_id.`);
    }
    if (requireTeacherValue(row, "title", assignmentPath) !== title) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same title.`);
    }
    if (requireTeacherValue(row, "version", assignmentPath) !== version) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same version.`);
    }

    const studentId = requireTeacherValue(row, "student_id", assignmentPath);
    const componentName = requireTeacherValue(row, "component_name", assignmentPath);
    const rawScore = parseTeacherNumber(row, "raw_score", assignmentPath);
    const maxScore = parseTeacherNumber(row, "max_score", assignmentPath);

    if (maxScore <= 0) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: max_score must be greater than 0.`);
    }

    if (rawScore < 0 || rawScore > maxScore) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: raw_score must be between 0 and max_score.`);
    }

    const componentId = componentIdFromName(componentName);
    if (!componentId) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: component_name must contain at least one letter or number.`);
    }

    if (!componentIdByName.has(componentName)) {
      componentNames.push(componentName);
      componentIdByName.set(componentName, componentId);
    }

    const duplicateKey = `${studentId}\u0000${componentName}`;
    if (scorePairs.has(duplicateKey)) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: student ${studentId} has more than one score for component ${componentName}.`);
    }
    scorePairs.add(duplicateKey);

    const memo = row.teacher_memo?.trim();
    if (memo && !teacherMemos.has(studentId)) {
      teacherMemos.set(studentId, memo);
    }

    if (hasWeightColumn) {
      if (!row.component_weight || row.component_weight.trim() === "") {
        throw new Error(`${assignmentPath} row ${row.__rowNumber}: component_weight is missing; either fill it for every row or remove the column.`);
      }

      const weight = parseTeacherNumber(row, "component_weight", assignmentPath);
      if (weight <= 0) {
        throw new Error(`${assignmentPath} row ${row.__rowNumber}: component_weight must be greater than 0.`);
      }

      const previousWeight = rawWeightByComponent.get(componentName);
      if (previousWeight !== undefined && previousWeight !== weight) {
        throw new Error(`${assignmentPath} row ${row.__rowNumber}: component ${componentName} uses a different component_weight than earlier rows.`);
      }
      rawWeightByComponent.set(componentName, weight);
    }
  }

  const weightMode: WeightMode = hasWeightColumn ? "provided_by_assignment_csv" : "inferred_equal";
  const inferredWeight = 100 / componentNames.length;
  const components = componentNames.map((componentName): ComponentRule => {
    return {
      id: componentIdByName.get(componentName) || componentIdFromName(componentName),
      name: componentName,
      weight: hasWeightColumn ? rawWeightByComponent.get(componentName) || 0 : inferredWeight,
      required: true
    };
  });

  const componentIds = new Set<string>();
  for (const component of components) {
    if (componentIds.has(component.id)) {
      throw new Error(`${assignmentPath}: component names must be distinct after simplification. Rename one of the duplicate-looking components.`);
    }
    componentIds.add(component.id);
  }

  if (hasWeightColumn) {
    const weightTotal = components.reduce((sum, component) => sum + component.weight, 0);
    if (Number(weightTotal.toFixed(2)) !== 100) {
      throw new Error(`${assignmentPath}: component_weight values must sum to 100. Current total is ${formatScore(weightTotal)}.`);
    }
  }

  const scores = rows.map((row): ScoreEvent => {
    const componentName = requireTeacherValue(row, "component_name", assignmentPath);
    return {
      student_id: requireTeacherValue(row, "student_id", assignmentPath),
      component_id: componentIdByName.get(componentName) || componentIdFromName(componentName),
      raw_score: parseTeacherNumber(row, "raw_score", assignmentPath),
      max_score: parseTeacherNumber(row, "max_score", assignmentPath)
    };
  });

  for (const studentId of studentIdsFromScores(scores)) {
    for (const componentName of componentNames) {
      const componentId = componentIdByName.get(componentName) || componentIdFromName(componentName);
      if (!scores.some((score) => score.student_id === studentId && score.component_id === componentId)) {
        throw new Error(`${assignmentPath}: student ${studentId} is missing score for component ${componentName}.`);
      }
    }
  }

  const inputWithoutFinalGrades = {
    course_rule: {
      course_id: courseId,
      title,
      version,
      components,
      grade_scale: standardGradeScale()
    },
    scores
  };

  return {
    input: {
      ...inputWithoutFinalGrades,
      final_grades: buildFinalGrades(inputWithoutFinalGrades)
    },
    teacherMemos,
    weightMode
  };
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

function studentIdsFromScores(scores: ScoreEvent[]): string[] {
  return [...new Set(scores.map((score) => score.student_id))].sort();
}

function computeTotalForStudent(courseRule: GradeLedgerInput["course_rule"], scores: ScoreEvent[]): number {
  let total = 0;

  for (const component of courseRule.components) {
    const related = scores.filter((score) => score.component_id === component.id);
    const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
    const max = related.reduce((sum, score) => sum + score.max_score, 0);
    total += max === 0 ? 0 : (raw / max) * component.weight;
  }

  return round2(total);
}

function buildFinalGrades(input: Omit<GradeLedgerInput, "final_grades">): FinalGradeRecord[] {
  return studentIdsFromScores(input.scores).map((studentId) => {
    const studentScores = input.scores.filter((score) => score.student_id === studentId);
    const total = computeTotalForStudent(input.course_rule, studentScores);

    return {
      student_id: studentId,
      declared_total: total,
      declared_letter_grade: letterGrade(total, input.course_rule.grade_scale),
      declared_pass_status: passStatus(total, input.course_rule.grade_scale)
    };
  });
}

function firstMemoByStudent(rows: ScoreRow[]): Map<string, string> {
  const memos = new Map<string, string>();

  for (const row of rows) {
    const studentId = row.student_id?.trim();
    const memo = row.teacher_memo?.trim();
    if (studentId && memo && !memos.has(studentId)) {
      memos.set(studentId, memo);
    }
  }

  return memos;
}

export function buildGradeLedgerInputFromCsv(rubricPath = DEFAULT_RUBRIC_PATH, scoresPath = DEFAULT_SCORES_PATH): {
  input: GradeLedgerInput;
  teacherMemos: Map<string, string>;
  weightMode: WeightMode;
} {
  const rubricRows = readCsv<RubricRow>(rubricPath);
  const scoreRows = readCsv<ScoreRow>(scoresPath);
  const courseRule = buildCourseRule(rubricRows);
  const scores = buildScores(scoreRows, new Set(courseRule.components.map((component) => component.id)));
  const inputWithoutFinalGrades = {
    course_rule: courseRule,
    scores
  };
  const input: GradeLedgerInput = {
    ...inputWithoutFinalGrades,
    final_grades: buildFinalGrades(inputWithoutFinalGrades)
  };

  return {
    input,
    teacherMemos: firstMemoByStudent(scoreRows),
    weightMode: "provided_by_rubric_csv"
  };
}

function aliasForIndex(index: number): string {
  return `student-${String(index + 1).padStart(3, "0")}`;
}

function buildAliasMap(input: GradeLedgerInput): Map<string, string> {
  return new Map(studentIdsFromScores(input.scores).map((studentId, index) => [studentId, aliasForIndex(index)]));
}

function anonymizeInput(input: GradeLedgerInput, aliases: Map<string, string>): GradeLedgerInput {
  return {
    course_rule: input.course_rule,
    scores: input.scores.map((score) => ({
      ...score,
      student_id: aliases.get(score.student_id) || score.student_id
    })),
    final_grades: input.final_grades.map((record) => ({
      ...record,
      student_id: aliases.get(record.student_id) || record.student_id
    }))
  };
}

function formatScore(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function buildBreakdown(input: GradeLedgerInput, studentId: string): string {
  return input.course_rule.components
    .map((component) => {
      const related = input.scores.filter(
        (score) => score.student_id === studentId && score.component_id === component.id
      );
      const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
      const max = related.reduce((sum, score) => sum + score.max_score, 0);

      return `${component.name.toLowerCase()} ${formatScore(raw)}/${formatScore(max)}`;
    })
    .join(", ");
}

function buildDisplayBreakdown(input: GradeLedgerInput, studentId: string, separator: string): string {
  return input.course_rule.components
    .map((component) => {
      const related = input.scores.filter(
        (score) => score.student_id === studentId && score.component_id === component.id
      );
      const raw = related.reduce((sum, score) => sum + score.raw_score, 0);
      const max = related.reduce((sum, score) => sum + score.max_score, 0);

      return `${component.name} ${formatScore(raw)}/${formatScore(max)}`;
    })
    .join(separator);
}

function buildStudentExplanation(input: GradeLedgerInput, studentId: string): string {
  const finalGrade = input.final_grades.find((record) => record.student_id === studentId);
  if (!finalGrade) {
    throw new Error(`Final grade not found for student_id: ${studentId}`);
  }

  return [
    `Your score is ${formatScore(finalGrade.declared_total)}.`,
    `Breakdown: ${buildBreakdown(input, studentId)}.`,
    "Calculation can be checked in the receipt.",
    "For calculation questions, check the receipt.",
    "For teacher judgment questions, ask the teacher.",
    "Novara does not replace teacher judgment."
  ].join(" ");
}

function buildJapaneseStudentMessage(input: GradeLedgerInput, studentId: string, alias: string): string {
  const finalGrade = input.final_grades.find((record) => record.student_id === studentId);
  if (!finalGrade) {
    throw new Error(`Final grade not found for student_id: ${studentId}`);
  }

  return [
    `${alias}: あなたの点数は${formatScore(finalGrade.declared_total)}点です。`,
    `内訳は ${buildDisplayBreakdown(input, studentId, "、")} です。`,
    "計算の確認はReceiptを見てください。",
    "先生の裁量判断については先生に確認してください。",
    "Novaraは先生の判断を置き換えるものではありません。"
  ].join("");
}

function buildTraditionalChineseStudentMessage(input: GradeLedgerInput, studentId: string, alias: string): string {
  const finalGrade = input.final_grades.find((record) => record.student_id === studentId);
  if (!finalGrade) {
    throw new Error(`Final grade not found for student_id: ${studentId}`);
  }

  return [
    `${alias}: 你的分數是${formatScore(finalGrade.declared_total)}分。`,
    `明細為 ${buildDisplayBreakdown(input, studentId, "、")}。`,
    "計算確認請查看Receipt。",
    "若是老師裁量判斷相關問題，請向老師確認。",
    "Novara不取代老師的判斷。"
  ].join("");
}

function reviewInputForStudent(receipt: GradeLedgerReceipt, teacherMemo: string | undefined): HumanReviewNoteInput {
  const memo = teacherMemo?.trim() || DEFAULT_TEACHER_MEMO;

  return {
    review_status: receipt.verdict.result === "MATCH" ? "REVIEWED_NO_CHANGE" : "REVIEW_REQUIRED",
    reviewer_role: "teacher_mock",
    reason_codes:
      receipt.verdict.result === "MATCH"
        ? ["HUMAN_JUDGMENT_REQUIRED"]
        : ["CALCULATION_MISMATCH", "LETTER_GRADE_MISMATCH"],
    review_summary: memo
  };
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function copyJson(path: string, value: unknown): void {
  writeJson(path, value);
}

function buildPublicIndex(outputs: StudentOutput[]): string {
  const lines = [
    "Novara Grade Ledger v0.1.4 Teacher Starter Kit Demo Pack",
    "",
    "This demo pack uses anonymized student aliases and synthetic data.",
    "Calculation questions -> receipt.",
    "Teacher judgment questions -> teacher.",
    "Novara does not replace teacher judgment.",
    "",
    "Files:",
    ...outputs.map((output) => {
      return [
        `- ${output.alias}`,
        `receipt=${output.alias}-receipt.json`,
        `review_note=${output.alias}-human-review-note.json`,
        `explanation=${output.alias}-explanation.txt`,
        `verdict=${output.receipt.verdict.result}`,
        `score=${formatScore(Number(output.receipt.declared_result.declared_total))}`
      ].join(" ");
    })
  ];

  return lines.join("\n") + "\n";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function weightModeLabel(weightMode: WeightMode): string {
  if (weightMode === "provided_by_assignment_csv") return "Weights were provided by assignment.csv.";
  if (weightMode === "provided_by_rubric_csv") return "Weights were provided by rubric.csv.";
  return "Weights were inferred equally across assignment.csv components.";
}

function buildTeacherSummaryHtml(input: GradeLedgerInput, outputs: StudentOutput[], weightMode: WeightMode): string {
  const rows = outputs
    .map((output) => {
      const receiptVerification = verifyGradeLedgerReceipt(output.receipt);
      const reviewVerification = verifyHumanReviewNote(output.reviewNote, output.receipt);
      return `
        <tr>
          <td>${escapeHtml(output.alias)}</td>
          <td>${escapeHtml(formatScore(Number(output.receipt.declared_result.declared_total)))}</td>
          <td>${escapeHtml(receiptVerification.result)}</td>
          <td>${escapeHtml(reviewVerification.result)}</td>
          <td><code>student_messages_ja.txt</code>, <code>student_messages_zh-TW.txt</code></td>
        </tr>
      `;
    })
    .join("");
  const componentList = input.course_rule.components
    .map((component) => `<li>${escapeHtml(component.name)}: ${escapeHtml(formatScore(component.weight))}%</li>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(input.course_rule.title)} - Teacher Summary</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 32px; color: #17202a; line-height: 1.45; }
    table { border-collapse: collapse; width: 100%; margin-top: 16px; }
    th, td { border: 1px solid #cfd8dc; padding: 8px 10px; text-align: left; }
    th { background: #eef3f5; }
    .note { background: #f6f8fa; border: 1px solid #d7dee2; padding: 12px; margin: 16px 0; }
  </style>
</head>
<body>
  <h1>${escapeHtml(input.course_rule.title)}</h1>
  <p>Students: ${outputs.length}</p>
  <div class="note">
    <p>${escapeHtml(weightModeLabel(weightMode))}</p>
    <p>Calculation questions -> receipt. Teacher judgment questions -> teacher.</p>
    <p>Novara does not replace teacher judgment.</p>
  </div>
  <h2>Components</h2>
  <ul>
    ${componentList}
  </ul>
  <h2>Student Outputs</h2>
  <table>
    <thead>
      <tr>
        <th>Student alias</th>
        <th>Total score</th>
        <th>Receipt verification</th>
        <th>Review note verification</th>
        <th>Student message output</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
</body>
</html>
`;
}

function buildTeacherReadyReadme(weightMode: WeightMode): string {
  return [
    "Novara Grade Ledger v0.1.4 Teacher Starter Kit",
    "",
    "Open first:",
    "teacher_summary.html",
    "",
    "Student message files:",
    "student_messages_ja.txt",
    "student_messages_zh-TW.txt",
    "",
    weightModeLabel(weightMode),
    "",
    "Calculation questions -> receipt.",
    "Teacher judgment questions -> teacher.",
    "Novara does not replace teacher judgment.",
    "",
    "This folder uses anonymized student aliases and synthetic data."
  ].join("\n") + "\n";
}

function buildStudentMessages(outputs: StudentOutput[], language: "ja" | "zh-TW"): string {
  return outputs
    .map((output) => language === "ja" ? output.japaneseMessage : output.traditionalChineseMessage)
    .join("\n\n") + "\n";
}

function prepareOutputDirs(outDir: string): {
  receiptsDir: string;
  reviewNotesDir: string;
  explanationsDir: string;
  demoPackDir: string;
  teacherReadyDir: string;
} {
  rmSync(outDir, { recursive: true, force: true });

  const receiptsDir = join(outDir, "receipts");
  const reviewNotesDir = join(outDir, "review-notes");
  const explanationsDir = join(outDir, "student-explanations");
  const demoPackDir = join(outDir, "demo-pack");
  const teacherReadyDir = join(outDir, "teacher-ready");

  mkdirSync(receiptsDir, { recursive: true });
  mkdirSync(reviewNotesDir, { recursive: true });
  mkdirSync(explanationsDir, { recursive: true });
  mkdirSync(demoPackDir, { recursive: true });
  mkdirSync(teacherReadyDir, { recursive: true });

  return {
    receiptsDir,
    reviewNotesDir,
    explanationsDir,
    demoPackDir,
    teacherReadyDir
  };
}

export function runTeacherStarterKit(options: {
  assignmentPath?: string | null;
  rubricPath?: string;
  scoresPath?: string;
  outDir?: string;
} = {}): TeacherStarterKitResult {
  const outDir = options.outDir || DEFAULT_OUT_DIR;
  const assignmentPath = options.assignmentPath === undefined ? DEFAULT_ASSIGNMENT_PATH : options.assignmentPath;
  const source =
    assignmentPath && existsSync(assignmentPath)
      ? buildGradeLedgerInputFromAssignmentCsv(assignmentPath)
      : buildGradeLedgerInputFromCsv(options.rubricPath || DEFAULT_RUBRIC_PATH, options.scoresPath || DEFAULT_SCORES_PATH);
  const { input, teacherMemos, weightMode } = source;
  const aliases = buildAliasMap(input);
  const anonymizedInput = anonymizeInput(input, aliases);
  const dirs = prepareOutputDirs(outDir);
  const inputPath = join(outDir, "grade-ledger-input.json");
  const anonymizedInputPath = join(dirs.demoPackDir, "anonymized-grade-ledger-input.json");

  writeJson(inputPath, input);
  writeJson(anonymizedInputPath, anonymizedInput);

  const outputs = input.final_grades.map((record): StudentOutput => {
    const alias = aliases.get(record.student_id);
    if (!alias) {
      throw new Error(`Alias not found for student_id: ${record.student_id}`);
    }

    const receipt = buildGradeLedgerReceipt(input, record.student_id);
    const reviewNote = buildHumanReviewNote(receipt, reviewInputForStudent(receipt, teacherMemos.get(record.student_id)));
    const explanationText = buildStudentExplanation(input, record.student_id);
    const japaneseMessage = buildJapaneseStudentMessage(input, record.student_id, alias);
    const traditionalChineseMessage = buildTraditionalChineseStudentMessage(input, record.student_id, alias);
    const anonymizedReceipt = buildGradeLedgerReceipt(anonymizedInput, alias);
    const anonymizedReviewNote = buildHumanReviewNote(
      anonymizedReceipt,
      reviewInputForStudent(anonymizedReceipt, teacherMemos.get(record.student_id))
    );
    const anonymizedExplanation = buildStudentExplanation(anonymizedInput, alias);

    const receiptPath = join(dirs.receiptsDir, `${receipt.decision_id}.json`);
    const reviewNotePath = join(dirs.reviewNotesDir, `${receipt.decision_id}-HUMAN-REVIEW-NOTE.json`);
    const explanationPath = join(dirs.explanationsDir, `${alias}-explanation.txt`);
    const demoReceiptPath = join(dirs.demoPackDir, `${alias}-receipt.json`);
    const demoReviewNotePath = join(dirs.demoPackDir, `${alias}-human-review-note.json`);
    const demoExplanationPath = join(dirs.demoPackDir, `${alias}-explanation.txt`);

    writeJson(receiptPath, receipt);
    writeJson(reviewNotePath, reviewNote);
    writeFileSync(explanationPath, explanationText + "\n", "utf8");
    copyJson(demoReceiptPath, anonymizedReceipt);
    copyJson(demoReviewNotePath, anonymizedReviewNote);
    writeFileSync(demoExplanationPath, anonymizedExplanation + "\n", "utf8");

    return {
      rawStudentId: record.student_id,
      alias,
      receipt,
      reviewNote,
      explanationText,
      receiptPath,
      reviewNotePath,
      explanationPath,
      demoReceiptPath,
      demoReviewNotePath,
      demoExplanationPath,
      japaneseMessage,
      traditionalChineseMessage
    };
  });

  const publicIndexPath = join(dirs.demoPackDir, "index.txt");
  const teacherSummaryPath = join(dirs.teacherReadyDir, "teacher_summary.html");
  const japaneseMessagesPath = join(dirs.teacherReadyDir, "student_messages_ja.txt");
  const traditionalChineseMessagesPath = join(dirs.teacherReadyDir, "student_messages_zh-TW.txt");
  const teacherReadyReadmePath = join(dirs.teacherReadyDir, "README.txt");

  writeFileSync(publicIndexPath, buildPublicIndex(outputs), "utf8");
  writeFileSync(teacherSummaryPath, buildTeacherSummaryHtml(input, outputs, weightMode), "utf8");
  writeFileSync(japaneseMessagesPath, buildStudentMessages(outputs, "ja"), "utf8");
  writeFileSync(traditionalChineseMessagesPath, buildStudentMessages(outputs, "zh-TW"), "utf8");
  writeFileSync(teacherReadyReadmePath, buildTeacherReadyReadme(weightMode), "utf8");

  return {
    input,
    outputs,
    inputPath,
    demoPackPath: dirs.demoPackDir,
    publicIndexPath,
    teacherReadyPath: dirs.teacherReadyDir,
    teacherSummaryPath,
    japaneseMessagesPath,
    traditionalChineseMessagesPath,
    teacherReadyReadmePath,
    weightMode
  };
}

function main(): void {
  const result = runTeacherStarterKit();

  console.log("NOVARA TEACHER STARTER KIT v0.1.4");
  console.log("");
  console.log("Input:", result.inputPath);
  console.log("Teacher-ready:", result.teacherReadyPath);
  console.log("Demo pack:", result.demoPackPath);
  console.log("Public index:", result.publicIndexPath);
  console.log("");

  for (const output of result.outputs) {
    const receiptVerification = verifyGradeLedgerReceipt(output.receipt);
    const reviewVerification = verifyHumanReviewNote(output.reviewNote, output.receipt);

    console.log("Student alias:", output.alias);
    console.log("Receipt:", output.receiptPath);
    console.log("Receipt verification:", receiptVerification.result);
    console.log("Review note:", output.reviewNotePath);
    console.log("Review note verification:", reviewVerification.result);
    console.log("Explanation:", output.explanationPath);
    console.log("");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
