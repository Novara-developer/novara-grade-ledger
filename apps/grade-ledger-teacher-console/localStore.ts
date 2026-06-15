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

export const STORE_ROOT = join(process.cwd(), "out", "teacher-console-store");
export type VerificationResult = "MATCH" | "MISMATCH" | "UNVERIFIABLE";
export type StudentRecord = {
  record_id: string;
  created_at: string;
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
  artifact_paths: {
    receipt_path: string;
    human_review_note_path: string;
    student_summary_path: string;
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
  const exact = (value: string, filter?: string) =>
    !filter || value.toLowerCase() === filter.trim().toLowerCase();
  return records
    .filter(record => {
      const haystack = [
        record.student_ref,
        record.course_id,
        record.course_name,
        record.subject_name,
        record.assignment_id,
        record.assignment_name,
        record.computed_letter_grade,
        record.verification_result,
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!query || haystack.includes(query)) &&
        exact(record.course_id, filters.course_id) &&
        (!filters.subject_name ||
          record.subject_name
            .toLowerCase()
            .includes(filters.subject_name.trim().toLowerCase())) &&
        exact(record.assignment_id, filters.assignment_id) &&
        exact(record.student_ref, filters.student_ref) &&
        exact(record.computed_letter_grade, filters.computed_letter_grade) &&
        exact(record.verification_result, filters.result)
      );
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function saveRecord(
  result: TeacherConsoleResult,
  verificationLabel: string,
  root = STORE_ROOT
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
  writeJson(receiptPath, result.receipt satisfies GradeReceiptV015);
  writeJson(reviewPath, result.sidecar satisfies HumanReviewSidecarV015);
  writeFileSync(summaryPath, result.student_summary, "utf8");
  const record: StudentRecord = {
    record_id: recordId,
    created_at: createdAt,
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
    artifact_paths: {
      receipt_path: join("records", recordId, "receipt.json"),
      human_review_note_path: join(
        "records",
        recordId,
        "human_review_note.json"
      ),
      student_summary_path: join("records", recordId, "student_summary.txt"),
    },
  };
  const index = readRecordIndex(root).filter(
    entry => entry.record_id !== recordId
  );
  index.push(record);
  writeJson(dirs(root).index, index);
  return record;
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
  };
  const name = names[kind];
  if (!name) throw new Error("Unknown artifact.");
  return join(dirs(root).records, safeId(record.record_id), name);
}
