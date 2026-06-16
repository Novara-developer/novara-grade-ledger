import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "fs";
import { join } from "path";
import type { PolicyProfile, TeacherConsoleInput } from "./gradeConsole";
import { STORE_ROOT, safeId, type StudentRecord } from "./localStore";

export type GradeComponentType =
  | "attendance"
  | "participation"
  | "quiz"
  | "assignment"
  | "midterm"
  | "final"
  | "custom";
export type GradeComponentStatus =
  | "draft"
  | "active"
  | "published"
  | "unsubmitted";
export type GradebookVerificationStatus =
  | "not_generated"
  | "receipt_generated"
  | "mismatch"
  | "unverifiable";

export type GradebookProfile = {
  gradebook_id: string;
  owner_teacher_id: string;
  owner_teacher_display_name: string;
  academic_year: string;
  grade_year: string;
  department_id: string;
  department_name: string;
  class_group: string;
  class_label: string;
  course_id: string;
  course_name: string;
  subject_name: string;
  policy_profile_id: string;
  created_at: string;
  updated_at: string;
};

export type GradeComponent = {
  component_id: string;
  component_name: string;
  component_type: GradeComponentType;
  max_score: number;
  weight: number;
  status: GradeComponentStatus;
  due_label: string;
  teacher_note: string;
};

export type StudentRosterEntry = {
  student_ref: string;
  student_display_name: string;
  department_id: string;
  department_name: string;
  class_group: string;
  class_label: string;
  active: boolean;
};

export type GradebookComponentScore = {
  component_id: string;
  raw_score: number | null;
  max_score: number;
  submitted: boolean;
  late_days: number;
  teacher_note: string;
};

export type GradebookScoreRow = {
  student_ref: string;
  component_scores: GradebookComponentScore[];
  attendance: {
    total_classes: number;
    absent_classes: number;
  };
  manual_adjustment: number;
  current_score: number;
  current_weight_completed: number;
  projected_final_score_if_missing_zero: number;
  verification_status: GradebookVerificationStatus;
  linked_record_id?: string;
};

export type Gradebook = {
  profile: GradebookProfile;
  components: GradeComponent[];
  roster: StudentRosterEntry[];
  rows: GradebookScoreRow[];
};

export type GradebookIndexEntry = GradebookProfile & {
  student_refs: string[];
  component_ids: string[];
  component_names: string[];
  computed_letter_grades: string[];
  verification_results: string[];
};

export type ScorePasteResult = {
  rows: GradebookScoreRow[];
  unknown_student_refs: string[];
  unknown_component_names: string[];
};

function gradebookDirs(root = STORE_ROOT) {
  return {
    gradebooks: join(root, "gradebooks"),
    index: join(root, "gradebook-index.json"),
  };
}

function writeJson(path: string, value: unknown): void {
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function ensureGradebookStore(root = STORE_ROOT): void {
  const paths = gradebookDirs(root);
  mkdirSync(paths.gradebooks, { recursive: true });
  try {
    readFileSync(paths.index, "utf8");
  } catch {
    writeJson(paths.index, []);
  }
}

function text(value: unknown, fallback = ""): string {
  return String(value ?? fallback).trim();
}

function finite(value: unknown, fallback = 0): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function componentStatus(value: unknown): GradeComponentStatus {
  return ["draft", "active", "published", "unsubmitted"].includes(String(value))
    ? (value as GradeComponentStatus)
    : "active";
}

function componentType(value: unknown): GradeComponentType {
  return [
    "attendance",
    "participation",
    "quiz",
    "assignment",
    "midterm",
    "final",
    "custom",
  ].includes(String(value))
    ? (value as GradeComponentType)
    : "custom";
}

export function parseRosterPaste(input: string): StudentRosterEntry[] {
  return String(input || "")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .filter(line => line.toLowerCase() !== "student_ref,student_display_name")
    .map(line => {
      const separator = line.includes("\t") ? "\t" : ",";
      const [studentRef, ...nameParts] = line.split(separator);
      return {
        student_ref: text(studentRef),
        student_display_name: text(nameParts.join(",")) || text(studentRef),
        department_id: "",
        department_name: "",
        class_group: "",
        class_label: "",
        active: true,
      };
    })
    .filter(entry => Boolean(entry.student_ref));
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(value.trim());
      value = "";
    } else {
      value += char;
    }
  }
  cells.push(value.trim());
  return cells;
}

function componentKey(value: string): string {
  return text(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function gradeComponentWeightTotal(
  components: GradeComponent[]
): number {
  return Number(
    components
      .reduce((total, component) => total + finite(component.weight), 0)
      .toFixed(2)
  );
}

export function calculateGradebookRow(
  row: GradebookScoreRow,
  components: GradeComponent[]
): GradebookScoreRow {
  let currentScore = finite(row.manual_adjustment);
  let projected = finite(row.manual_adjustment);
  let completedWeight = 0;
  const scoreMap = new Map(
    row.component_scores.map(score => [score.component_id, score])
  );
  const component_scores = components.map(component => {
    const existing = scoreMap.get(component.component_id);
    const raw = existing?.raw_score ?? null;
    const max = finite(existing?.max_score, component.max_score);
    const submitted = Boolean(existing?.submitted) && raw !== null;
    if (submitted && max > 0) {
      const contribution = (finite(raw) / max) * finite(component.weight);
      currentScore += contribution;
      projected += contribution;
      completedWeight += finite(component.weight);
    }
    return {
      component_id: component.component_id,
      raw_score: raw,
      max_score: max,
      submitted,
      late_days: finite(existing?.late_days),
      teacher_note: text(existing?.teacher_note),
    };
  });
  return {
    ...row,
    component_scores,
    manual_adjustment: finite(row.manual_adjustment),
    attendance: {
      total_classes: finite(row.attendance?.total_classes),
      absent_classes: finite(row.attendance?.absent_classes),
    },
    current_score: Number(currentScore.toFixed(2)),
    current_weight_completed: Number(completedWeight.toFixed(2)),
    projected_final_score_if_missing_zero: Number(projected.toFixed(2)),
    verification_status: row.verification_status || "not_generated",
  };
}

export function remainingWeight(row: GradebookScoreRow): number {
  return Number(
    Math.max(0, 100 - finite(row.current_weight_completed)).toFixed(2)
  );
}

export function requiredRemainingScore(
  currentWeightedPoints: number,
  remainingWeight: number,
  targetThreshold: number
): number | null {
  if (!Number.isFinite(remainingWeight) || remainingWeight <= 0) return null;
  return Number(
    (
      ((targetThreshold - currentWeightedPoints) / remainingWeight) *
      100
    ).toFixed(2)
  );
}

export function parseScorePaste(
  input: string,
  gradebook: Gradebook
): ScorePasteResult {
  const lines = String(input || "")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    return {
      rows: gradebook.rows,
      unknown_student_refs: [],
      unknown_component_names: [],
    };
  }
  const headers = splitCsvLine(lines[0]);
  const componentByKey = new Map(
    gradebook.components.flatMap(component => [
      [componentKey(component.component_id), component],
      [componentKey(component.component_name), component],
    ])
  );
  const studentRefs = new Set(gradebook.roster.map(entry => entry.student_ref));
  const unknownStudents = new Set<string>();
  const unknownComponents = new Set<string>();
  const rowMap = new Map(gradebook.rows.map(row => [row.student_ref, row]));
  for (const line of lines.slice(1)) {
    const cells = splitCsvLine(line);
    const studentRef = text(cells[0]);
    if (!studentRefs.has(studentRef)) {
      unknownStudents.add(studentRef);
      continue;
    }
    const existing =
      rowMap.get(studentRef) ||
      calculateGradebookRow(
        {
          student_ref: studentRef,
          component_scores: [],
          attendance: { total_classes: 0, absent_classes: 0 },
          manual_adjustment: 0,
          current_score: 0,
          current_weight_completed: 0,
          projected_final_score_if_missing_zero: 0,
          verification_status: "not_generated",
        },
        gradebook.components
      );
    const scores = new Map(
      existing.component_scores.map(score => [score.component_id, score])
    );
    headers.slice(1).forEach((header, index) => {
      const component = componentByKey.get(componentKey(header));
      if (!component) {
        unknownComponents.add(header);
        return;
      }
      const rawText = text(cells[index + 1]);
      const raw = rawText === "" ? null : finite(rawText);
      scores.set(component.component_id, {
        component_id: component.component_id,
        raw_score: raw,
        max_score: component.max_score,
        submitted: raw !== null,
        late_days: scores.get(component.component_id)?.late_days || 0,
        teacher_note: scores.get(component.component_id)?.teacher_note || "",
      });
    });
    rowMap.set(
      studentRef,
      calculateGradebookRow(
        {
          ...existing,
          component_scores: [...scores.values()],
        },
        gradebook.components
      )
    );
  }
  return {
    rows: gradebook.roster
      .map(entry => rowMap.get(entry.student_ref)!)
      .filter(Boolean),
    unknown_student_refs: [...unknownStudents],
    unknown_component_names: [...unknownComponents],
  };
}

function csvCell(value: unknown): string {
  const textValue = String(value ?? "");
  return /[",\n]/.test(textValue)
    ? `"${textValue.replace(/"/g, '""')}"`
    : textValue;
}

export function gradebookToCsv(gradebook: Gradebook): string {
  const header = [
    "student_ref",
    "student_display_name",
    ...gradebook.components.map(component => component.component_id),
    "manual_adjustment",
    "current_score",
    "completed_weight",
    "remaining_weight",
    "verification_status",
    "linked_record_id",
  ];
  const rows = gradebook.roster.map(entry => {
    const row =
      gradebook.rows.find(
        candidate => candidate.student_ref === entry.student_ref
      ) ||
      calculateGradebookRow(
        {
          student_ref: entry.student_ref,
          component_scores: [],
          attendance: { total_classes: 0, absent_classes: 0 },
          manual_adjustment: 0,
          current_score: 0,
          current_weight_completed: 0,
          projected_final_score_if_missing_zero: 0,
          verification_status: "not_generated",
        },
        gradebook.components
      );
    const scores = new Map(
      row.component_scores.map(score => [score.component_id, score])
    );
    return [
      entry.student_ref,
      entry.student_display_name,
      ...gradebook.components.map(component => {
        const score = scores.get(component.component_id);
        return score?.submitted ? score.raw_score : "";
      }),
      row.manual_adjustment,
      row.current_score,
      row.current_weight_completed,
      remainingWeight(row),
      row.verification_status,
      row.linked_record_id || "",
    ];
  });
  return (
    [header, ...rows].map(row => row.map(csvCell).join(",")).join("\n") + "\n"
  );
}

function normalizeGradebook(input: Gradebook): Gradebook {
  const now = new Date().toISOString();
  const profile = {
    ...input.profile,
    gradebook_id: safeId(
      text(input.profile.gradebook_id) || `GRADEBOOK-${Date.now()}`
    ),
    owner_teacher_id: text(input.profile.owner_teacher_id),
    owner_teacher_display_name: text(input.profile.owner_teacher_display_name),
    academic_year: text(input.profile.academic_year, "unspecified"),
    grade_year: text(input.profile.grade_year, "unspecified"),
    department_id: text(
      input.profile.department_id,
      input.profile.department_name
    ),
    department_name: text(input.profile.department_name, "unspecified"),
    class_group: text(input.profile.class_group, "unspecified"),
    class_label: text(input.profile.class_label, input.profile.class_group),
    course_id: text(input.profile.course_id, "COURSE"),
    course_name: text(input.profile.course_name, "Course"),
    subject_name: text(input.profile.subject_name, input.profile.course_name),
    policy_profile_id: text(input.profile.policy_profile_id),
    created_at: text(input.profile.created_at, now),
    updated_at: now,
  };
  const componentIds = new Set<string>();
  const components = (input.components || []).map((component, index) => {
    const component_id = safeId(
      text(component.component_id) || `COMP-${index + 1}`
    );
    if (componentIds.has(component_id))
      throw new Error(`Duplicate component: ${component_id}`);
    componentIds.add(component_id);
    const max_score = finite(component.max_score, 100);
    if (max_score <= 0)
      throw new Error("Component max_score must be greater than 0.");
    return {
      component_id,
      component_name: text(component.component_name, component_id),
      component_type: componentType(component.component_type),
      max_score,
      weight: finite(component.weight),
      status: componentStatus(component.status),
      due_label: text(component.due_label),
      teacher_note: text(component.teacher_note),
    };
  });
  const roster = (input.roster || []).map(entry => ({
    student_ref: safeId(text(entry.student_ref)),
    student_display_name: text(entry.student_display_name, entry.student_ref),
    department_id: text(entry.department_id, profile.department_id),
    department_name: text(entry.department_name, profile.department_name),
    class_group: text(entry.class_group, profile.class_group),
    class_label: text(entry.class_label, profile.class_label),
    active: entry.active !== false,
  }));
  const rowMap = new Map((input.rows || []).map(row => [row.student_ref, row]));
  const rows = roster.map(entry =>
    calculateGradebookRow(
      rowMap.get(entry.student_ref) || {
        student_ref: entry.student_ref,
        component_scores: [],
        attendance: { total_classes: 0, absent_classes: 0 },
        manual_adjustment: 0,
        current_score: 0,
        current_weight_completed: 0,
        projected_final_score_if_missing_zero: 0,
        verification_status: "not_generated",
      },
      components
    )
  );
  return { profile, components, roster, rows };
}

function readGradebookIndex(root = STORE_ROOT): GradebookIndexEntry[] {
  ensureGradebookStore(root);
  return JSON.parse(
    readFileSync(gradebookDirs(root).index, "utf8")
  ) as GradebookIndexEntry[];
}

function writeGradebookIndex(
  index: GradebookIndexEntry[],
  root = STORE_ROOT
): void {
  writeJson(gradebookDirs(root).index, index);
}

function indexEntry(gradebook: Gradebook): GradebookIndexEntry {
  return {
    ...gradebook.profile,
    student_refs: gradebook.roster.map(entry => entry.student_ref),
    component_ids: gradebook.components.map(
      component => component.component_id
    ),
    component_names: gradebook.components.map(
      component => component.component_name
    ),
    computed_letter_grades: [],
    verification_results: gradebook.rows.map(row => row.verification_status),
  };
}

export function saveGradebook(
  gradebook: Gradebook,
  root = STORE_ROOT
): Gradebook {
  ensureGradebookStore(root);
  const value = normalizeGradebook(gradebook);
  writeJson(
    join(gradebookDirs(root).gradebooks, `${value.profile.gradebook_id}.json`),
    value
  );
  const index = readGradebookIndex(root).filter(
    entry => entry.gradebook_id !== value.profile.gradebook_id
  );
  index.push(indexEntry(value));
  writeGradebookIndex(index, root);
  return value;
}

export function listGradebooks(root = STORE_ROOT): GradebookIndexEntry[] {
  return readGradebookIndex(root).sort((a, b) =>
    b.updated_at.localeCompare(a.updated_at)
  );
}

export function getGradebook(id: string, root = STORE_ROOT): Gradebook | null {
  ensureGradebookStore(root);
  try {
    return JSON.parse(
      readFileSync(
        join(gradebookDirs(root).gradebooks, `${safeId(id)}.json`),
        "utf8"
      )
    ) as Gradebook;
  } catch {
    return null;
  }
}

export function gradebooksVisibleTo(
  gradebooks: GradebookIndexEntry[],
  teacherId: string,
  role: "teacher" | "admin"
): GradebookIndexEntry[] {
  return role === "admin"
    ? gradebooks
    : gradebooks.filter(gradebook => gradebook.owner_teacher_id === teacherId);
}

export function canAccessGradebook(
  gradebook: { owner_teacher_id: string },
  teacherId: string,
  role: "teacher" | "admin"
): boolean {
  return role === "admin" || gradebook.owner_teacher_id === teacherId;
}

export function searchGradebooks(
  gradebooks: GradebookIndexEntry[],
  filters: Record<string, string | undefined>
): GradebookIndexEntry[] {
  const query = text(filters.query).toLowerCase();
  const exact = (value: string | undefined, filter?: string) =>
    !filter || text(value).toLowerCase() === text(filter).toLowerCase();
  const includes = (value: string | undefined, filter?: string) =>
    !filter || text(value).toLowerCase().includes(text(filter).toLowerCase());
  const anyExact = (values: string[], filter?: string) =>
    !filter || values.some(value => exact(value, filter));
  const anyIncludes = (values: string[], filter?: string) =>
    !filter || values.some(value => includes(value, filter));
  return gradebooks.filter(gradebook => {
    const haystack = [
      gradebook.owner_teacher_id,
      gradebook.owner_teacher_display_name,
      gradebook.academic_year,
      gradebook.grade_year,
      gradebook.department_id,
      gradebook.department_name,
      gradebook.class_group,
      gradebook.class_label,
      gradebook.course_id,
      gradebook.course_name,
      gradebook.subject_name,
      ...gradebook.student_refs,
      ...gradebook.component_ids,
      ...gradebook.component_names,
      ...gradebook.computed_letter_grades,
      ...gradebook.verification_results,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!query || haystack.includes(query)) &&
      exact(gradebook.owner_teacher_id, filters.teacher_id) &&
      exact(gradebook.academic_year, filters.academic_year) &&
      exact(gradebook.grade_year, filters.grade_year) &&
      exact(gradebook.department_id, filters.department_id) &&
      includes(gradebook.department_name, filters.department_name) &&
      exact(gradebook.class_group, filters.class_group) &&
      includes(gradebook.class_label, filters.class_label) &&
      exact(gradebook.course_id, filters.course_id) &&
      includes(gradebook.course_name, filters.course_name) &&
      includes(gradebook.subject_name, filters.subject_name) &&
      anyExact(gradebook.student_refs, filters.student_ref) &&
      anyExact(gradebook.component_ids, filters.component_id) &&
      anyIncludes(gradebook.component_names, filters.component_name) &&
      anyExact(
        gradebook.computed_letter_grades,
        filters.computed_letter_grade
      ) &&
      anyExact(
        gradebook.verification_results,
        filters.verification_result || filters.result
      )
    );
  });
}

export function gradebookRowToTeacherInput(
  gradebook: Gradebook,
  row: GradebookScoreRow,
  policy: PolicyProfile,
  teacherId: string
): TeacherConsoleInput {
  const calculated = calculateGradebookRow(row, gradebook.components);
  return {
    policy: {
      ...policy,
      assignment_id: `${gradebook.profile.gradebook_id}-CURRENT`,
      assignment_name: `${gradebook.profile.course_name} current gradebook aggregate`,
      grading_items: [
        {
          item_id: "gradebook_current",
          item_name: "Gradebook current aggregate",
          max_score: 100,
          weight: 100,
        },
      ],
    },
    student_ref: calculated.student_ref,
    scores: {
      gradebook_current: {
        raw_score: Math.max(0, Math.min(100, calculated.current_score)),
        max_score: 100,
      },
    },
    late_days: 0,
    manual_adjustment: 0,
    absent_classes: calculated.attendance.absent_classes,
    teacher_comment:
      "Generated from the local Gradebook Ledger row. The receipt records the current aggregate only; component metadata is stored in local_metadata.json.",
    reviewer_ref: teacherId,
  };
}

export function gradebookMetadata(
  gradebook: Gradebook,
  row: GradebookScoreRow
): Record<string, unknown> {
  const calculated = calculateGradebookRow(row, gradebook.components);
  return {
    gradebook: gradebook.profile,
    gradebook_components: gradebook.components,
    gradebook_row: calculated,
    receipt_scope:
      "Current aggregate score from the Gradebook Ledger row. This does not prove final grade correctness.",
  };
}

export function linkGradebookRecord(
  gradebook: Gradebook,
  studentRef: string,
  record: StudentRecord,
  root = STORE_ROOT
): Gradebook {
  const updated = {
    ...gradebook,
    rows: gradebook.rows.map(row =>
      row.student_ref === studentRef
        ? {
            ...row,
            verification_status:
              record.verification_result === "MATCH"
                ? "receipt_generated"
                : record.verification_result === "MISMATCH"
                  ? "mismatch"
                  : "unverifiable",
            linked_record_id: record.record_id,
          }
        : row
    ),
  };
  return saveGradebook(updated, root);
}
