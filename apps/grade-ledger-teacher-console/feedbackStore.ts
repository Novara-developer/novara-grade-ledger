import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "fs";
import { join } from "path";
import { STORE_ROOT, safeId } from "./localStore";

export type TeacherFeedbackAnswers = {
  explain_grades: string;
  still_annoying: string;
  easier_than_excel: string;
  real_class_needed: string;
  tronclass_difference: string;
};

export type TeacherFeedback = {
  feedback_id: string;
  created_at: string;
  teacher_id: string;
  teacher_display_name: string;
  gradebook_id?: string;
  answers: TeacherFeedbackAnswers;
};

function feedbackDir(root = STORE_ROOT): string {
  return join(root, "feedback");
}

function writeJson(path: string, value: unknown): void {
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function ensureFeedbackStore(root = STORE_ROOT): void {
  mkdirSync(feedbackDir(root), { recursive: true });
}

function text(value: unknown): string {
  return String(value ?? "").trim();
}

export function saveTeacherFeedback(
  input: {
    teacher_id: string;
    teacher_display_name: string;
    gradebook_id?: string;
    answers: Partial<TeacherFeedbackAnswers>;
  },
  root = STORE_ROOT
): TeacherFeedback {
  ensureFeedbackStore(root);
  const createdAt = new Date().toISOString();
  const feedback: TeacherFeedback = {
    feedback_id: safeId(
      `FEEDBACK-${input.teacher_id}-${createdAt.replace(/[^0-9A-Za-z]+/g, "-")}`
    ),
    created_at: createdAt,
    teacher_id: safeId(input.teacher_id),
    teacher_display_name: text(input.teacher_display_name),
    gradebook_id: input.gradebook_id ? safeId(input.gradebook_id) : undefined,
    answers: {
      explain_grades: text(input.answers.explain_grades),
      still_annoying: text(input.answers.still_annoying),
      easier_than_excel: text(input.answers.easier_than_excel),
      real_class_needed: text(input.answers.real_class_needed),
      tronclass_difference: text(input.answers.tronclass_difference),
    },
  };
  writeJson(join(feedbackDir(root), `${feedback.feedback_id}.json`), feedback);
  return feedback;
}

export function listTeacherFeedback(root = STORE_ROOT): TeacherFeedback[] {
  ensureFeedbackStore(root);
  return readdirSync(feedbackDir(root))
    .filter(name => name.endsWith(".json"))
    .map(
      name =>
        JSON.parse(
          readFileSync(join(feedbackDir(root), name), "utf8")
        ) as TeacherFeedback
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function feedbackVisibleTo(
  feedback: TeacherFeedback[],
  teacherId: string,
  role: "teacher" | "admin"
): TeacherFeedback[] {
  return role === "admin"
    ? feedback
    : feedback.filter(entry => entry.teacher_id === teacherId);
}
