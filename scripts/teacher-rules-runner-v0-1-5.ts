import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";
import {
  buildGradeLedgerReceiptV015,
  verifyGradeLedgerReceiptV015,
  type GradeLedgerReceiptV015
} from "../shared/gradeLedgerReceiptV015";
import {
  buildRuleTraceV015,
  parseRuleFactsCsvV015,
  parseTeacherRulesCsvV015,
  type RuleApplication,
  type RuleFact,
  type TeacherRule
} from "../shared/teacherRulesV015";
import type {
  ComponentRule,
  FinalGradeRecord,
  GradeLedgerInput,
  GradeScale,
  ScoreEvent
} from "../shared/gradeLedgerEngine";

type CsvRow = {
  __rowNumber: number;
  [key: string]: string | number;
};

type AssignmentRow = CsvRow & {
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

type VerificationResult = {
  student_id: string;
  receipt_file: string;
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  receipt_digest: string;
};

type HumanReviewNoteV015 = {
  schema_version: "0.1.5";
  note_type: "NOVARA_HUMAN_REVIEW_NOTE_V0_1_5";
  decision_id: string;
  student_id: string;
  course_id: string;
  linked_receipt_digest: string;
  review_status: "REVIEW_REQUIRED";
  review_required_reasons: string[];
  teacher_judgment_applications: RuleApplication[];
  teacher_reasons: string[];
};

type HumanReviewNoteIndexV015 = {
  schema_version: "0.1.5";
  index_type: "NOVARA_HUMAN_REVIEW_NOTE_INDEX_V0_1_5";
  review_note_count: number;
  review_notes: Array<{
    decision_id: string;
    student_id: string;
    course_id: string;
    linked_receipt_digest: string;
    review_status: "REVIEW_REQUIRED";
    review_note_file: string;
  }>;
};

export type TeacherRulesRunnerV015Result = {
  output_dir: string;
  grade_ledger_input_path: string;
  receipts_dir: string;
  verification_results_path: string;
  index_path: string;
  teacher_summary_path: string;
  student_explanations_dir: string;
  review_notes_dir: string;
  review_notes_index_path: string;
  receipts: GradeLedgerReceiptV015[];
  review_notes: HumanReviewNoteV015[];
  verification_results: {
    schema_version: "0.1.5";
    result: "MATCH" | "MISMATCH";
    generated_receipt_count: number;
    match_count: number;
    mismatch_count: number;
    receipts: VerificationResult[];
  };
};

const DEFAULT_ASSIGNMENT_PATH = "data/teacher-starter-kit/assignment.csv";
const DEFAULT_RULES_PATH = "data/teacher-starter-kit/rules.csv";
const DEFAULT_RULE_FACTS_PATH = "data/teacher-starter-kit/rule_facts.csv";
const DEFAULT_OUT_DIR = "out/teacher-rules-v0-1-5";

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

function requireValue(row: CsvRow, field: string, sourceName: string): string {
  const value = row[field];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${sourceName} row ${row.__rowNumber}: ${field} is missing.`);
  }

  return value.trim();
}

function parseNumber(row: CsvRow, field: string, sourceName: string): number {
  const raw = requireValue(row, field, sourceName);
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

function studentIdsFromScores(scores: ScoreEvent[]): string[] {
  return [...new Set(scores.map((score) => score.student_id))].sort();
}

function formatScore(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function readAssignmentAsBaseInput(assignmentPath: string): Omit<GradeLedgerInput, "final_grades"> {
  const rows = parseCsv(readFileSync(assignmentPath, "utf8"), assignmentPath) as AssignmentRow[];

  if (rows.length === 0) {
    throw new Error(`${assignmentPath}: add at least one student score row.`);
  }

  const requiredColumns = [
    "course_id",
    "title",
    "version",
    "student_id",
    "component_name",
    "raw_score",
    "max_score",
    "teacher_memo"
  ];

  for (const column of requiredColumns) {
    if (!(column in rows[0])) {
      throw new Error(`${assignmentPath}: required column ${column} is missing.`);
    }
  }

  const hasWeightColumn = "component_weight" in rows[0];
  const first = rows[0];
  const courseId = requireValue(first, "course_id", assignmentPath);
  const title = requireValue(first, "title", assignmentPath);
  const version = requireValue(first, "version", assignmentPath);
  const componentNames: string[] = [];
  const componentIdByName = new Map<string, string>();
  const weightByComponent = new Map<string, number>();
  const scorePairs = new Set<string>();

  for (const row of rows) {
    if (requireValue(row, "course_id", assignmentPath) !== courseId) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same course_id.`);
    }
    if (requireValue(row, "title", assignmentPath) !== title) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same title.`);
    }
    if (requireValue(row, "version", assignmentPath) !== version) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: all rows must use the same version.`);
    }

    const studentId = requireValue(row, "student_id", assignmentPath);
    const componentName = requireValue(row, "component_name", assignmentPath);
    const rawScore = parseNumber(row, "raw_score", assignmentPath);
    const maxScore = parseNumber(row, "max_score", assignmentPath);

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

    const scoreKey = `${studentId}\u0000${componentName}`;
    if (scorePairs.has(scoreKey)) {
      throw new Error(`${assignmentPath} row ${row.__rowNumber}: student ${studentId} has more than one score for component ${componentName}.`);
    }
    scorePairs.add(scoreKey);

    if (hasWeightColumn) {
      const weight = parseNumber(row, "component_weight", assignmentPath);
      if (weight <= 0) {
        throw new Error(`${assignmentPath} row ${row.__rowNumber}: component_weight must be greater than 0.`);
      }

      const previousWeight = weightByComponent.get(componentName);
      if (previousWeight !== undefined && previousWeight !== weight) {
        throw new Error(`${assignmentPath} row ${row.__rowNumber}: component ${componentName} uses a different component_weight than earlier rows.`);
      }
      weightByComponent.set(componentName, weight);
    }
  }

  const inferredWeight = 100 / componentNames.length;
  const components = componentNames.map((componentName): ComponentRule => ({
    id: componentIdByName.get(componentName) || componentIdFromName(componentName),
    name: componentName,
    weight: hasWeightColumn ? weightByComponent.get(componentName) || 0 : inferredWeight,
    required: true
  }));

  const componentIds = new Set<string>();
  for (const component of components) {
    if (componentIds.has(component.id)) {
      throw new Error(`${assignmentPath}: component names must be distinct after simplification.`);
    }
    componentIds.add(component.id);
  }

  const weightTotal = components.reduce((sum, component) => sum + component.weight, 0);
  if (Number(weightTotal.toFixed(2)) !== 100) {
    throw new Error(`${assignmentPath}: component weights must sum to 100. Current total is ${formatScore(weightTotal)}.`);
  }

  const scores = rows.map((row): ScoreEvent => {
    const componentName = requireValue(row, "component_name", assignmentPath);
    return {
      student_id: requireValue(row, "student_id", assignmentPath),
      component_id: componentIdByName.get(componentName) || componentIdFromName(componentName),
      raw_score: parseNumber(row, "raw_score", assignmentPath),
      max_score: parseNumber(row, "max_score", assignmentPath)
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

  return {
    course_rule: {
      course_id: courseId,
      title,
      version,
      components,
      grade_scale: standardGradeScale()
    },
    scores
  };
}

function buildRuleTraceFinalGrades(
  inputWithoutFinalGrades: Omit<GradeLedgerInput, "final_grades">,
  rules: TeacherRule[],
  facts: RuleFact[]
): FinalGradeRecord[] {
  const traceInput: GradeLedgerInput = {
    ...inputWithoutFinalGrades,
    final_grades: []
  };

  return studentIdsFromScores(inputWithoutFinalGrades.scores).map((studentId) => {
    const trace = buildRuleTraceV015(traceInput, rules, facts, studentId);

    return {
      student_id: studentId,
      declared_total: Number(trace.final_score_before_letter),
      declared_letter_grade: trace.final_letter_grade,
      declared_pass_status: trace.final_pass_status
    };
  });
}

function requireExplicitFactsForRunner(
  studentIds: string[],
  rules: TeacherRule[],
  facts: RuleFact[]
): void {
  const factKeys = new Set(facts.map((fact) => `${fact.student_id}\u0000${fact.rule_id}\u0000${fact.fact_name}`));

  for (const studentId of studentIds) {
    for (const rule of rules) {
      if (rule.rule_type !== "late_penalty" && rule.rule_type !== "manual_adjustment") {
        continue;
      }

      const factName = rule.rule_type === "late_penalty" ? "days_late" : "manual_adjustment_points";
      const factKey = `${studentId}\u0000${rule.rule_id}\u0000${factName}`;
      if (!factKeys.has(factKey)) {
        throw new Error(
          `Missing explicit ${factName} fact for student ${studentId} and rule ${rule.rule_id} in rule_facts.csv.`
        );
      }
    }
  }
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n", "utf8");
}

function isNoOpManualAdjustment(application: RuleApplication): boolean {
  return application.rule_type === "manual_adjustment" &&
    Number(application.delta) === 0 &&
    application.teacher_reason === "No manual adjustment recorded.";
}

function buildHumanReviewNoteV015(
  receipt: GradeLedgerReceiptV015,
  studentId: string,
  courseId: string,
  linkedReceiptDigest: string
): HumanReviewNoteV015 | undefined {
  const reviewApplications = receipt.rule_trace.rule_applications.filter(
    (application) => application.requires_review && !isNoOpManualAdjustment(application)
  );

  if (reviewApplications.length === 0) {
    return undefined;
  }

  return {
    schema_version: "0.1.5",
    note_type: "NOVARA_HUMAN_REVIEW_NOTE_V0_1_5",
    decision_id: receipt.decision_id,
    student_id: studentId,
    course_id: courseId,
    linked_receipt_digest: linkedReceiptDigest,
    review_status: "REVIEW_REQUIRED",
    review_required_reasons: [...new Set(
      reviewApplications.map((application) => application.review_required_reason || application.rule_type)
    )],
    teacher_judgment_applications: reviewApplications.filter((application) => application.teacher_judgment),
    teacher_reasons: [...new Set(
      reviewApplications
        .map((application) => application.teacher_reason)
        .filter((reason): reason is string => reason !== undefined)
    )]
  };
}

function buildIndex(result: TeacherRulesRunnerV015Result): string {
  const lines = [
    "Novara Grade Ledger v0.1.5 Teacher Rules Run",
    "",
    `output_dir=${result.output_dir}`,
    `grade_ledger_input=grade-ledger-input.json`,
    `verification_results=verification-results.json`,
    `teacher_summary=teacher-summary.txt`,
    `student_explanations=student-explanations/`,
    `review_notes=review-notes/`,
    `review_notes_index=review-notes-index.json`,
    `receipt_count=${result.receipts.length}`,
    `review_note_count=${result.review_notes.length}`,
    `verification_result=${result.verification_results.result}`,
    "",
    "Receipts:",
    ...result.verification_results.receipts.map((receipt) => {
      return `- ${receipt.student_id} receipts/${receipt.receipt_file} ${receipt.result}`;
    })
  ];

  return lines.join("\n") + "\n";
}

function buildStudentExplanation(studentId: string, receipt: GradeLedgerReceiptV015): string {
  const trace = receipt.rule_trace;
  const lines = [
    "Novara Grade Ledger v0.1.5 Student Explanation",
    "",
    `Student ID: ${studentId}`,
    `Base weighted score: ${trace.base_score}`,
    "",
    "Rule applications:"
  ];

  trace.rule_applications.forEach((application, index) => {
    lines.push(
      `${index + 1}. ${application.rule_id} (${application.rule_type})`,
      `   Before score: ${application.before_score}`
    );

    if (application.rule_type === "late_penalty" && application.delta !== undefined) {
      lines.push(`   Late penalty delta: ${application.delta}`);
    } else if (application.rule_type === "manual_adjustment" && application.delta !== undefined) {
      lines.push(`   Manual adjustment delta: ${application.delta}`);
    } else if (application.delta !== undefined) {
      lines.push(`   Delta: ${application.delta}`);
    }

    if (application.verdict !== undefined) {
      lines.push(`   Verdict: ${application.verdict}`);
    }

    lines.push(
      `   After score: ${application.after_score}`,
      `   Review required: ${application.requires_review ? "YES" : "NO"}`
    );

    if (application.review_required_reason !== undefined) {
      lines.push(`   Review required reason (review_required_reason): ${application.review_required_reason}`);
    }

    if (application.teacher_reason !== undefined) {
      lines.push(`   Teacher reason: ${application.teacher_reason}`);
    }
  });

  lines.push(
    "",
    `Final score: ${trace.final_score_before_letter}`,
    `Final letter grade: ${trace.final_letter_grade}`,
    `Final pass status: ${trace.final_pass_status}`,
    "",
    "Novara records and verifies the calculation trail. Novara does not replace the teacher's judgment."
  );

  return lines.join("\n") + "\n";
}

function buildTeacherSummary(
  input: GradeLedgerInput,
  result: TeacherRulesRunnerV015Result
): string {
  const receiptByStudent = new Map(
    result.verification_results.receipts.map((verification, index) => [verification.student_id, result.receipts[index]])
  );
  const studentIds = result.verification_results.receipts.map((verification) => verification.student_id);
  const lines = [
    "Novara Grade Ledger v0.1.5 Teacher Summary",
    "",
    `Course ID: ${input.course_rule.course_id}`,
    `Course title: ${input.course_rule.title}`,
    `Course version: ${input.course_rule.version}`,
    `Number of students: ${studentIds.length}`,
    `Number of receipts: ${result.receipts.length}`,
    `Verification result: ${result.verification_results.result}`,
    `MATCH receipts: ${result.verification_results.match_count}`,
    `MISMATCH receipts: ${result.verification_results.mismatch_count}`,
    "",
    "Students:",
    ...studentIds.map((studentId) => `- ${studentId}`)
  ];

  for (const studentId of studentIds) {
    const receipt = receiptByStudent.get(studentId);

    if (!receipt) {
      throw new Error(`Could not resolve receipt for student ${studentId}.`);
    }

    const reviewApplications = receipt.rule_trace.rule_applications.filter((application) => application.requires_review);
    lines.push(
      "",
      `Student: ${studentId}`,
      `Final score: ${receipt.rule_trace.final_score_before_letter}`,
      `Final letter grade: ${receipt.rule_trace.final_letter_grade}`,
      `Final pass status: ${receipt.rule_trace.final_pass_status}`,
      `Review required: ${reviewApplications.length > 0 ? "YES" : "NO"}`,
      `Rule applications requiring review: ${
        reviewApplications.length === 0
          ? "none"
          : reviewApplications
              .map((application) => {
                const reason = application.review_required_reason
                  ? `; reason=${application.review_required_reason}`
                  : "";
                return `${application.rule_id} (${application.rule_type}${reason})`;
              })
              .join(", ")
      }`
    );
  }

  return lines.join("\n") + "\n";
}

export function runTeacherRulesRunnerV015(options: {
  assignmentPath?: string;
  rulesPath?: string;
  ruleFactsPath?: string;
  outDir?: string;
} = {}): TeacherRulesRunnerV015Result {
  const assignmentPath = options.assignmentPath || DEFAULT_ASSIGNMENT_PATH;
  const rulesPath = options.rulesPath || DEFAULT_RULES_PATH;
  const ruleFactsPath = options.ruleFactsPath || DEFAULT_RULE_FACTS_PATH;
  const outDir = options.outDir || DEFAULT_OUT_DIR;
  const receiptsDir = join(outDir, "receipts");
  const studentExplanationsDir = join(outDir, "student-explanations");
  const reviewNotesDir = join(outDir, "review-notes");

  const rules = parseTeacherRulesCsvV015(readFileSync(rulesPath, "utf8"), rulesPath);
  const facts = parseRuleFactsCsvV015(readFileSync(ruleFactsPath, "utf8"), rules, ruleFactsPath);
  const inputWithoutFinalGrades = readAssignmentAsBaseInput(assignmentPath);
  requireExplicitFactsForRunner(studentIdsFromScores(inputWithoutFinalGrades.scores), rules, facts);
  const input: GradeLedgerInput = {
    ...inputWithoutFinalGrades,
    final_grades: buildRuleTraceFinalGrades(inputWithoutFinalGrades, rules, facts)
  };

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(receiptsDir, { recursive: true });
  mkdirSync(studentExplanationsDir, { recursive: true });
  mkdirSync(reviewNotesDir, { recursive: true });

  const gradeLedgerInputPath = join(outDir, "grade-ledger-input.json");
  const verificationResultsPath = join(outDir, "verification-results.json");
  const indexPath = join(outDir, "index.txt");
  const teacherSummaryPath = join(outDir, "teacher-summary.txt");
  const reviewNotesIndexPath = join(outDir, "review-notes-index.json");
  writeJson(gradeLedgerInputPath, input);

  const receipts = studentIdsFromScores(input.scores).map((studentId) => {
    const receipt = buildGradeLedgerReceiptV015(input, studentId, rules, facts);
    writeJson(join(receiptsDir, `${studentId}.json`), receipt);
    return receipt;
  });

  const receiptResults = receipts.map((receipt): VerificationResult => {
    const verification = verifyGradeLedgerReceiptV015(receipt);
    const studentId = input.final_grades.find((grade) => receipt.decision_id.endsWith(`-${grade.student_id}`))?.student_id;

    if (!studentId) {
      throw new Error(`Could not resolve student_id for receipt ${receipt.decision_id}.`);
    }

    return {
      student_id: studentId,
      receipt_file: `${studentId}.json`,
      result: verification.result,
      fail_codes: verification.fail_codes,
      receipt_digest: verification.receipt_digest
    };
  });

  const matchCount = receiptResults.filter((receipt) => receipt.result === "MATCH").length;
  const verificationResults: TeacherRulesRunnerV015Result["verification_results"] = {
    schema_version: "0.1.5",
    result: matchCount === receiptResults.length ? "MATCH" : "MISMATCH",
    generated_receipt_count: receipts.length,
    match_count: matchCount,
    mismatch_count: receiptResults.length - matchCount,
    receipts: receiptResults
  };

  const reviewNotes = receipts.flatMap((receipt, index) => {
    const verification = receiptResults[index];
    const note = buildHumanReviewNoteV015(
      receipt,
      verification.student_id,
      input.course_rule.course_id,
      verification.receipt_digest
    );

    return note ? [note] : [];
  });

  const reviewNotesIndex: HumanReviewNoteIndexV015 = {
    schema_version: "0.1.5",
    index_type: "NOVARA_HUMAN_REVIEW_NOTE_INDEX_V0_1_5",
    review_note_count: reviewNotes.length,
    review_notes: reviewNotes.map((note) => ({
      decision_id: note.decision_id,
      student_id: note.student_id,
      course_id: note.course_id,
      linked_receipt_digest: note.linked_receipt_digest,
      review_status: note.review_status,
      review_note_file: `review-notes/${note.student_id}.json`
    }))
  };

  const result: TeacherRulesRunnerV015Result = {
    output_dir: outDir,
    grade_ledger_input_path: gradeLedgerInputPath,
    receipts_dir: receiptsDir,
    verification_results_path: verificationResultsPath,
    index_path: indexPath,
    teacher_summary_path: teacherSummaryPath,
    student_explanations_dir: studentExplanationsDir,
    review_notes_dir: reviewNotesDir,
    review_notes_index_path: reviewNotesIndexPath,
    receipts,
    review_notes: reviewNotes,
    verification_results: verificationResults
  };

  writeJson(verificationResultsPath, verificationResults);
  reviewNotes.forEach((note) => writeJson(join(reviewNotesDir, `${note.student_id}.json`), note));
  writeJson(reviewNotesIndexPath, reviewNotesIndex);
  writeFileSync(indexPath, buildIndex(result), "utf8");
  writeFileSync(teacherSummaryPath, buildTeacherSummary(input, result), "utf8");
  result.verification_results.receipts.forEach((verification, index) => {
    writeFileSync(
      join(studentExplanationsDir, `${verification.student_id}.txt`),
      buildStudentExplanation(verification.student_id, receipts[index]),
      "utf8"
    );
  });

  return result;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = runTeacherRulesRunnerV015();

  console.log("NOVARA TEACHER RULES v0.1.5 RUNNER");
  console.log("");
  console.log(`output_dir: ${result.output_dir}`);
  console.log(`receipts: ${result.receipts.length}`);
  console.log(`verification: ${result.verification_results.result}`);
}
