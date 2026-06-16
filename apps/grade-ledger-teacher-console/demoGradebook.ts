import type { TeacherAccount } from "./authStore";
import { defaultPolicyProfile, type PolicyProfile } from "./gradeConsole";
import {
  calculateGradebookRow,
  type Gradebook,
  type GradebookComponentScore,
} from "./gradebookStore";

export const DEMO_GRADEBOOK_ID = "DEMO-2026-HUM-A-ACADEMIC-WRITING-101";
export const DEMO_POLICY_ID = "DEMO-2026-HUM-A-ACADEMIC-WRITING-101-POLICY";

function teacherScopedId(base: string, teacher: TeacherAccount): string {
  return `${base}-${teacher.teacher_id}`
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

export function buildDemoPolicy(teacher: TeacherAccount): PolicyProfile {
  return {
    ...defaultPolicyProfile(),
    profile_id: teacherScopedId(DEMO_POLICY_ID, teacher),
    owner_teacher_id: teacher.teacher_id,
    owner_teacher_display_name: teacher.display_name,
    academic_year: "2026",
    grade_year: "1",
    department_id: "HUM",
    department_name: "Humanities",
    class_group: "A",
    class_label: "Year 1 Class A",
    course_id: "2026-HUM-ACADEMIC-WRITING-101",
    course_name: "Academic Writing 101",
    subject_name: "Writing",
    teacher_label: teacher.display_name,
    assignment_id: "GRADEBOOK-CURRENT",
    assignment_name: "Current gradebook aggregate",
    policy_version: "0.2.1-demo",
    created_at: "2026-06-16T00:00:00.000Z",
    grading_items: [
      {
        item_id: "gradebook_current",
        item_name: "Gradebook current aggregate",
        max_score: 100,
        weight: 100,
      },
    ],
    grade_thresholds: [
      { letter: "A", min_score: 80 },
      { letter: "B", min_score: 70 },
      { letter: "C", min_score: 60 },
      { letter: "D", min_score: 50 },
      { letter: "F", min_score: 0 },
    ],
    attendance_rule: {
      total_classes: 15,
      absence_threshold_ratio: 1 / 3,
      action_when_exceeded: "REVIEW_REQUIRED",
    },
  };
}

function score(
  component_id: string,
  raw_score: number | null,
  max_score: number,
  note = ""
): GradebookComponentScore {
  return {
    component_id,
    raw_score,
    max_score,
    submitted: raw_score !== null,
    late_days: 0,
    teacher_note: note,
  };
}

export function buildDemoGradebook(teacher: TeacherAccount): Gradebook {
  const policyId = teacherScopedId(DEMO_POLICY_ID, teacher);
  const components = [
    {
      component_id: "ATTENDANCE",
      component_name: "Attendance",
      component_type: "attendance" as const,
      max_score: 10,
      weight: 10,
      status: "active" as const,
      due_label: "",
      teacher_note: "",
    },
    {
      component_id: "PARTICIPATION",
      component_name: "Participation",
      component_type: "participation" as const,
      max_score: 10,
      weight: 10,
      status: "active" as const,
      due_label: "",
      teacher_note: "",
    },
    {
      component_id: "QUIZ-1",
      component_name: "Quiz 1",
      component_type: "quiz" as const,
      max_score: 100,
      weight: 10,
      status: "active" as const,
      due_label: "",
      teacher_note: "",
    },
    {
      component_id: "QUIZ-2",
      component_name: "Quiz 2",
      component_type: "quiz" as const,
      max_score: 100,
      weight: 10,
      status: "active" as const,
      due_label: "",
      teacher_note: "",
    },
    {
      component_id: "MIDTERM",
      component_name: "Midterm",
      component_type: "midterm" as const,
      max_score: 100,
      weight: 30,
      status: "active" as const,
      due_label: "",
      teacher_note: "",
    },
    {
      component_id: "FINAL",
      component_name: "Final",
      component_type: "final" as const,
      max_score: 100,
      weight: 30,
      status: "unsubmitted" as const,
      due_label: "",
      teacher_note: "",
    },
  ];
  const roster = Array.from({ length: 8 }, (_, index) => ({
    student_ref: `STUDENT-DEMO-${String(index + 1).padStart(3, "0")}`,
    student_display_name: `Student ${[
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
    ][index]}`,
    department_id: "HUM",
    department_name: "Humanities",
    class_group: "A",
    class_label: "Year 1 Class A",
    active: true,
  }));
  const rawRows = [
    { scores: [10, 10, 96, 94, 91], absent: 0, adjustment: 0 },
    { scores: [9, 9, 88, 90, 84], absent: 1, adjustment: 0 },
    { scores: [8, 8, 76, 74, 72], absent: 2, adjustment: 0 },
    { scores: [7, 7, 68, 66, 64], absent: 3, adjustment: 0 },
    { scores: [5, 6, 82, 79, 77], absent: 6, adjustment: 0 },
    { scores: [9, 8, 73, null, 70], absent: 1, adjustment: 0 },
    { scores: [8, 8, 69, 71, 68], absent: 2, adjustment: 2 },
    { scores: [6, 7, 58, 62, 60], absent: 4, adjustment: 0 },
  ];
  const rows = roster.map((entry, index) =>
    calculateGradebookRow(
      {
        student_ref: entry.student_ref,
        component_scores: [
          score("ATTENDANCE", rawRows[index].scores[0], 10),
          score("PARTICIPATION", rawRows[index].scores[1], 10),
          score("QUIZ-1", rawRows[index].scores[2], 100),
          score("QUIZ-2", rawRows[index].scores[3], 100),
          score("MIDTERM", rawRows[index].scores[4], 100),
          score("FINAL", null, 100),
        ],
        attendance: {
          total_classes: 15,
          absent_classes: rawRows[index].absent,
        },
        manual_adjustment: rawRows[index].adjustment,
        current_score: 0,
        current_weight_completed: 0,
        projected_final_score_if_missing_zero: 0,
        verification_status: "not_generated",
      },
      components
    )
  );
  return {
    profile: {
      gradebook_id: teacherScopedId(DEMO_GRADEBOOK_ID, teacher),
      owner_teacher_id: teacher.teacher_id,
      owner_teacher_display_name: teacher.display_name,
      academic_year: "2026",
      grade_year: "1",
      department_id: "HUM",
      department_name: "Humanities",
      class_group: "A",
      class_label: "Year 1 Class A",
      course_id: "2026-HUM-ACADEMIC-WRITING-101",
      course_name: "Academic Writing 101",
      subject_name: "Writing",
      policy_profile_id: policyId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    components,
    roster,
    rows,
  };
}
