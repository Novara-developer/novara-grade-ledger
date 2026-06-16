import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildDemoGradebook, buildDemoPolicy } from "../apps/grade-ledger-teacher-console/demoGradebook";
import {
  feedbackVisibleTo,
  listTeacherFeedback,
  saveTeacherFeedback,
} from "../apps/grade-ledger-teacher-console/feedbackStore";
import type { TeacherAccount } from "../apps/grade-ledger-teacher-console/authStore";

const teacher: TeacherAccount = {
  teacher_id: "TEACHER-DEMO",
  display_name: "Demo Teacher",
  department_id: "HUM",
  department_name: "Humanities",
  role: "teacher",
  password_hash: "unused",
  password_salt: "unused",
  must_change_password: false,
  created_at: "2026-06-16T00:00:00.000Z",
  last_login_at: null,
};

const policy = buildDemoPolicy(teacher);
assert.equal(policy.academic_year, "2026");
assert.equal(policy.department_id, "HUM");
assert.equal(policy.course_name, "Academic Writing 101");

const gradebook = buildDemoGradebook(teacher);
assert.equal(gradebook.roster.length, 8);
assert.deepEqual(
  gradebook.components.map(component => [
    component.component_name,
    component.component_type,
    component.max_score,
    component.weight,
    component.status,
  ]),
  [
    ["Attendance", "attendance", 10, 10, "active"],
    ["Participation", "participation", 10, 10, "active"],
    ["Quiz 1", "quiz", 100, 10, "active"],
    ["Quiz 2", "quiz", 100, 10, "active"],
    ["Midterm", "midterm", 100, 30, "active"],
    ["Final", "final", 100, 30, "unsubmitted"],
  ]
);
assert.ok(
  gradebook.rows.every(row => {
    const final = row.component_scores.find(
      score => score.component_id === "FINAL"
    );
    return final?.submitted === false && final.raw_score === null;
  }),
  "Final component must remain unsubmitted for every demo student."
);
assert.ok(
  gradebook.rows.some(row => row.attendance.absent_classes > 5),
  "Demo gradebook should include an attendance-risk student."
);
assert.ok(
  gradebook.rows.some(row =>
    row.component_scores.some(
      score => score.component_id === "QUIZ-2" && !score.submitted
    )
  ),
  "Demo gradebook should include a student missing Quiz 2."
);
assert.ok(
  gradebook.rows.some(row => row.manual_adjustment !== 0),
  "Demo gradebook should include a manual adjustment."
);

const root = mkdtempSync(join(tmpdir(), "novara-feedback-test-"));
try {
  const saved = saveTeacherFeedback(
    {
      teacher_id: teacher.teacher_id,
      teacher_display_name: teacher.display_name,
      gradebook_id: gradebook.profile.gradebook_id,
      answers: {
        explain_grades: "Yes",
        still_annoying: "Roster import",
        easier_than_excel: "Bulk edit",
        real_class_needed: "TRONClass export",
        tronclass_difference: "Clear",
      },
    },
    root
  );
  const feedback = listTeacherFeedback(root);
  assert.equal(feedback.length, 1);
  assert.equal(feedback[0].feedback_id, saved.feedback_id);
  assert.equal(feedback[0].gradebook_id, gradebook.profile.gradebook_id);
  assert.equal(
    feedbackVisibleTo(feedback, teacher.teacher_id, "teacher").length,
    1
  );
  assert.equal(feedbackVisibleTo(feedback, "OTHER", "teacher").length, 0);
  assert.equal(feedbackVisibleTo(feedback, "OTHER", "admin").length, 1);
} finally {
  rmSync(root, { recursive: true, force: true });
}

console.log("PASS: teacher demo hardening checks passed");
