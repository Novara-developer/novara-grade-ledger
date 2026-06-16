import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "fs";
import { basename, join } from "path";
import type {
  GradeReceiptV015,
  HumanReviewSidecarV015,
} from "../../shared/gradeLedgerDemoV015";
import type { PolicyProfile, TeacherConsoleResult } from "./gradeConsole";
import {
  validatePolicyProfile,
  verifyTeacherConsoleArtifacts,
} from "./gradeConsole";

export const STORE_ROOT =
  process.env.NOVARA_TEACHER_CONSOLE_STORE_ROOT ||
  join(process.cwd(), "out", "teacher-console-store");
export type VerificationResult = "MATCH" | "MISMATCH" | "UNVERIFIABLE";
export type StudentRecord = {
  record_id: string;
  created_at: string;
  teacher_id: string;
  teacher_display_name: string;
  created_by_teacher_id: string;
  last_modified_by_teacher_id: string;
  academic_year: string;
  grade_year: string;
  department_name: string;
  department_id: string;
  class_group: string;
  class_label: string;
  course_id: string;
  course_name: string;
  subject_name: string;
  assignment_id: string;
  assignment_name: string;
  student_ref: string;
  receipt_digest: string;
  verification_result: VerificationResult;
  verification_label: string;
  computed_total: string;
  computed_letter_grade: string;
  attendance?: TeacherConsoleResult["attendance"];
  gradebook_id?: string;
  component_ids?: string[];
  component_names?: string[];
  artifact_paths: {
    receipt_path: string;
    human_review_note_path: string;
    student_summary_path: string;
    local_metadata_path?: string;
  };
};

function dirs(root = STORE_ROOT) {
  return {
    policies: join(root, "policies"),
    records: join(root, "records"),
    index: join(root, "index.json"),
  };
}

function ensureStore(root = STORE_ROOT): void {
  const paths = dirs(root);
  mkdirSync(paths.policies, { recursive: true });
  mkdirSync(paths.records, { recursive: true });
  try {
    readFileSync(paths.index, "utf8");
  } catch {
    writeJson(paths.index, []);
  }
}

export function safeId(value: string): string {
  const id = basename(value)
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!id || id === "." || id === "..")
    throw new Error("A safe identifier is required.");
  return id.slice(0, 160);
}

function writeJson(path: string, value: unknown): void {
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

export function savePolicy(
  profile: PolicyProfile,
  root = STORE_ROOT
): PolicyProfile {
  ensureStore(root);
  const value = validatePolicyProfile(profile);
  value.profile_id = safeId(value.profile_id);
  writeJson(join(dirs(root).policies, `${value.profile_id}.json`), value);
  return value;
}

export function listPolicies(root = STORE_ROOT): PolicyProfile[] {
  ensureStore(root);
  return readdirSync(dirs(root).policies)
    .filter(name => name.endsWith(".json"))
    .map(
      name =>
        JSON.parse(
          readFileSync(join(dirs(root).policies, name), "utf8")
        ) as PolicyProfile
    )
    .sort(
      (a, b) =>
        a.course_name.localeCompare(b.course_name) ||
        a.assignment_name.localeCompare(b.assignment_name)
    );
}

export function policiesVisibleTo(
  policies: PolicyProfile[],
  teacherId: string,
  role: "teacher" | "admin"
): PolicyProfile[] {
  return role === "admin"
    ? policies
    : policies.filter(policy => policy.owner_teacher_id === teacherId);
}

export function getPolicy(id: string, root = STORE_ROOT): PolicyProfile | null {
  ensureStore(root);
  try {
    return JSON.parse(
      readFileSync(join(dirs(root).policies, `${safeId(id)}.json`), "utf8")
    ) as PolicyProfile;
  } catch {
    return null;
  }
}

export function readRecordIndex(root = STORE_ROOT): StudentRecord[] {
  ensureStore(root);
  return JSON.parse(readFileSync(dirs(root).index, "utf8")) as StudentRecord[];
}

export function searchRecords(
  records: StudentRecord[],
  filters: Record<string, string | undefined>
): StudentRecord[] {
  const query = (filters.query || "").trim().toLowerCase();
  const exact = (value: string | undefined, filter?: string) =>
    !filter || (value || "").toLowerCase() === filter.trim().toLowerCase();
  const includes = (value: string | undefined, filter?: string) =>
    !filter ||
    (value || "").toLowerCase().includes(filter.trim().toLowerCase());
  return records
    .filter(record => {
      const haystack = [
        record.student_ref,
        record.teacher_id,
        record.teacher_display_name,
        record.academic_year,
        record.grade_year,
        record.department_name,
        record.department_id,
        record.class_group,
        record.class_label,
        record.course_id,
        record.course_name,
        record.subject_name,
        record.assignment_id,
        record.assignment_name,
        record.gradebook_id,
        ...(record.component_ids || []),
        ...(record.component_names || []),
        record.computed_letter_grade,
        record.verification_result,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!query || haystack.includes(query)) &&
        exact(record.teacher_id, filters.teacher_id) &&
        exact(record.academic_year, filters.academic_year) &&
        exact(record.grade_year, filters.grade_year) &&
        (includes(record.department_name, filters.department_name) ||
          exact(record.department_id, filters.department_name)) &&
        exact(record.department_id, filters.department_id) &&
        exact(record.class_group, filters.class_group) &&
        includes(record.class_label, filters.class_label) &&
        exact(record.course_id, filters.course_id) &&
        includes(record.course_name, filters.course_name) &&
        includes(record.subject_name, filters.subject_name) &&
        exact(record.assignment_id, filters.assignment_id) &&
        includes(record.assignment_name, filters.assignment_name) &&
        exact(record.student_ref, filters.student_ref) &&
        (!filters.component_id ||
          (record.component_ids || []).some(componentId =>
            exact(componentId, filters.component_id)
          )) &&
        (!filters.component_name ||
          (record.component_names || []).some(componentName =>
            includes(componentName, filters.component_name)
          )) &&
        exact(record.computed_letter_grade, filters.computed_letter_grade) &&
        exact(
          record.verification_result,
          filters.verification_result || filters.result
        )
      );
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function saveRecord(
  result: TeacherConsoleResult,
  verificationLabel: string,
  root = STORE_ROOT,
  actor?: { teacher_id: string; display_name: string },
  extraMetadata?: Record<string, unknown>
): StudentRecord {
  ensureStore(root);
  const verification = verifyTeacherConsoleArtifacts(
    result.receipt,
    result.rule,
    result.sidecar
  );
  if (verification.result !== result.verification.result)
    throw new Error("Receipt verification changed before save.");
  const createdAt = new Date().toISOString();
  const recordId = safeId(
    `${result.receipt.decision_id}-${result.receipt.receipt_digest.slice(0, 12)}`
  );
  const recordDir = join(dirs(root).records, recordId);
  mkdirSync(recordDir, { recursive: true });
  const receiptPath = join(recordDir, "receipt.json");
  const reviewPath = join(recordDir, "human_review_note.json");
  const summaryPath = join(recordDir, "student_summary.txt");
  const metadataPath = join(recordDir, "local_metadata.json");
  writeJson(receiptPath, result.receipt satisfies GradeReceiptV015);
  writeJson(reviewPath, result.sidecar satisfies HumanReviewSidecarV015);
  writeFileSync(summaryPath, result.student_summary, "utf8");
  writeJson(metadataPath, {
    schema_version: "0.1.9-local-metadata",
    policy_profile_id: result.policy.profile_id,
    academic_year: result.policy.academic_year,
    grade_year: result.policy.grade_year,
    department_name: result.policy.department_name,
    department_id: result.policy.department_id,
    class_group: result.policy.class_group,
    class_label: result.policy.class_label,
    teacher_id: actor?.teacher_id || result.policy.owner_teacher_id,
    teacher_display_name:
      actor?.display_name || result.policy.owner_teacher_display_name,
    attendance: result.attendance,
    ...extraMetadata,
  });
  const record: StudentRecord = {
    record_id: recordId,
    created_at: createdAt,
    teacher_id: actor?.teacher_id || result.policy.owner_teacher_id,
    teacher_display_name:
      actor?.display_name || result.policy.owner_teacher_display_name,
    created_by_teacher_id: actor?.teacher_id || result.policy.owner_teacher_id,
    last_modified_by_teacher_id:
      actor?.teacher_id || result.policy.owner_teacher_id,
    academic_year: result.policy.academic_year,
    grade_year: result.policy.grade_year,
    department_name: result.policy.department_name,
    department_id: result.policy.department_id,
    class_group: result.policy.class_group,
    class_label: result.policy.class_label,
    course_id: result.policy.course_id,
    course_name: result.policy.course_name,
    subject_name: result.policy.subject_name,
    assignment_id: result.policy.assignment_id,
    assignment_name: result.policy.assignment_name,
    student_ref: result.receipt.student_ref,
    receipt_digest: result.receipt.receipt_digest,
    verification_result: verification.result,
    verification_label: verificationLabel,
    computed_total: result.receipt.computed_total,
    computed_letter_grade: result.receipt.computed_letter_grade,
    attendance: result.attendance,
    gradebook_id:
      typeof extraMetadata?.gradebook === "object" &&
      extraMetadata.gradebook !== null &&
      "gradebook_id" in extraMetadata.gradebook
        ? String(extraMetadata.gradebook.gradebook_id)
        : undefined,
    component_ids: Array.isArray(extraMetadata?.gradebook_components)
      ? extraMetadata.gradebook_components.map(component =>
          String(component.component_id)
        )
      : undefined,
    component_names: Array.isArray(extraMetadata?.gradebook_components)
      ? extraMetadata.gradebook_components.map(component =>
          String(component.component_name)
        )
      : undefined,
    artifact_paths: {
      receipt_path: join("records", recordId, "receipt.json"),
      human_review_note_path: join(
        "records",
        recordId,
        "human_review_note.json"
      ),
      student_summary_path: join("records", recordId, "student_summary.txt"),
      local_metadata_path: join("records", recordId, "local_metadata.json"),
    },
  };
  const index = readRecordIndex(root).filter(
    entry => entry.record_id !== recordId
  );
  index.push(record);
  writeJson(dirs(root).index, index);
  return record;
}

export function recordsVisibleTo(
  records: StudentRecord[],
  teacherId: string,
  role: "teacher" | "admin"
): StudentRecord[] {
  return role === "admin"
    ? records
    : records.filter(record => record.teacher_id === teacherId);
}

export function getRecord(id: string, root = STORE_ROOT): StudentRecord | null {
  return (
    readRecordIndex(root).find(record => record.record_id === safeId(id)) ||
    null
  );
}

export function artifactPath(
  record: StudentRecord,
  kind: string,
  root = STORE_ROOT
): string {
  const names: Record<string, string> = {
    receipt: "receipt.json",
    review: "human_review_note.json",
    summary: "student_summary.txt",
    metadata: "local_metadata.json",
  };
  const name = names[kind];
  if (!name) throw new Error("Unknown artifact.");
  return join(dirs(root).records, safeId(record.record_id), name);
}
