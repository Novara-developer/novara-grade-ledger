import { describe, it, expect } from "vitest";
import { recomputeGrades } from "./gradeEngine";
import type {
  CourseRule,
  AttendanceEvent,
  ScoreEvent,
  FinalGradeRecord,
} from "./gradeEngine";

describe("gradeEngine", () => {
  const mockRule: CourseRule = {
    course_id: "test-101",
    title: "Test Course",
    version: "v1",
    grade_scale: {
      pass_threshold: 60,
      letter_boundaries: [60, 70, 80, 90],
    },
    components: [
      {
        id: "attendance",
        name: "Attendance",
        weight: 0.1,
      },
      {
        id: "assignments",
        name: "Assignments",
        weight: 0.3,
        drop_lowest: 1,
      },
      {
        id: "exam",
        name: "Final Exam",
        weight: 0.6,
      },
    ],
  };

  it("should compute grades correctly with all components", () => {
    const attendance: AttendanceEvent[] = [
      { student_id: "student1", course_id: "test-101", date: "2024-01-01", source: "tron" },
      { student_id: "student1", course_id: "test-101", date: "2024-01-02", source: "tron" },
      { student_id: "student2", course_id: "test-101", date: "2024-01-01", source: "tron" },
    ];

    const scores: ScoreEvent[] = [
      { student_id: "student1", course_id: "test-101", component_id: "assignments", item_id: "a1", raw_score: 80, max_score: 100 },
      { student_id: "student1", course_id: "test-101", component_id: "assignments", item_id: "a2", raw_score: 90, max_score: 100 },
      { student_id: "student1", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 75, max_score: 100 },
      { student_id: "student2", course_id: "test-101", component_id: "assignments", item_id: "a1", raw_score: 60, max_score: 100 },
      { student_id: "student2", course_id: "test-101", component_id: "assignments", item_id: "a2", raw_score: 70, max_score: 100 },
      { student_id: "student2", course_id: "test-101", component_id: "assignments", item_id: "a3", raw_score: 80, max_score: 100 },
      { student_id: "student2", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 65, max_score: 100 },
    ];

    const finals: FinalGradeRecord[] = [
      {
        student_id: "student1",
        course_id: "test-101",
        final_numeric: 75,
        final_letter: "C",
        graded_by: "teacher",
        graded_at: "2024-01-15",
      },
      {
        student_id: "student2",
        course_id: "test-101",
        final_numeric: 70,
        final_letter: "C",
        graded_by: "teacher",
        graded_at: "2024-01-15",
      },
    ];

    const diffs = recomputeGrades(mockRule, attendance, scores, finals);

    expect(diffs).toHaveLength(2);

    const student1 = diffs.find((d) => d.student_id === "student1");
    expect(student1).toBeDefined();
    expect(student1?.recomputed.numeric).toBeCloseTo(82, 1);
    expect(student1?.recomputed.letter).toBe("B");
    expect(student1?.recomputed.pass_flag).toBe(true);
    expect(student1?.status).toBe("mismatch");

    const student2 = diffs.find((d) => d.student_id === "student2");
    expect(student2).toBeDefined();
    expect(student2?.recomputed.numeric).toBeCloseTo(66.5, 1);
    expect(student2?.recomputed.letter).toBe("D");
    expect(student2?.recomputed.pass_flag).toBe(true);
    expect(student2?.status).toBe("mismatch");
  });

  it("should handle missing original grades", () => {
    const attendance: AttendanceEvent[] = [];
    const scores: ScoreEvent[] = [
      { student_id: "student1", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 80, max_score: 100 },
    ];
    const finals: FinalGradeRecord[] = [];

    const diffs = recomputeGrades(mockRule, attendance, scores, finals);

    expect(diffs).toHaveLength(1);
    expect(diffs[0]?.status).toBe("missing_original");
  });

  it("should detect matching grades", () => {
    const attendance: AttendanceEvent[] = [];
    const scores: ScoreEvent[] = [
      { student_id: "student1", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 60, max_score: 100 },
    ];
    const finals: FinalGradeRecord[] = [
      {
        student_id: "student1",
        course_id: "test-101",
        final_numeric: 36,
        final_letter: "F",
        graded_by: "teacher",
        graded_at: "2024-01-15",
      },
    ];

    const diffs = recomputeGrades(mockRule, attendance, scores, finals);

    expect(diffs).toHaveLength(1);
    expect(diffs[0]?.recomputed.numeric).toBeCloseTo(36, 1);
    expect(diffs[0]?.status).toBe("match");
  });

  it("should apply minimum required ratio for attendance", () => {
    const ruleWithMinRatio: CourseRule = {
      ...mockRule,
      components: [
        {
          id: "attendance",
          name: "Attendance",
          weight: 0.2,
          min_required_ratio: 0.8,
        },
        {
          id: "exam",
          name: "Final Exam",
          weight: 0.8,
        },
      ],
    };

    const attendance: AttendanceEvent[] = [
      { student_id: "student1", course_id: "test-101", date: "2024-01-01", source: "tron" },
      { student_id: "student1", course_id: "test-101", date: "2024-01-02", source: "tron" },
      { student_id: "student2", course_id: "test-101", date: "2024-01-01", source: "tron" },
      { student_id: "student2", course_id: "test-101", date: "2024-01-02", source: "tron" },
      { student_id: "student2", course_id: "test-101", date: "2024-01-03", source: "tron" },
    ];

    const scores: ScoreEvent[] = [
      { student_id: "student1", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 90, max_score: 100 },
      { student_id: "student2", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 90, max_score: 100 },
    ];

    const finals: FinalGradeRecord[] = [];

    const diffs = recomputeGrades(ruleWithMinRatio, attendance, scores, finals);

    const student1 = diffs.find((d) => d.student_id === "student1");
    expect(student1?.recomputed.numeric).toBeCloseTo(72, 1);

    const student2 = diffs.find((d) => d.student_id === "student2");
    expect(student2?.recomputed.numeric).toBeCloseTo(92, 1);
  });

  it("should handle zero scores correctly", () => {
    const attendance: AttendanceEvent[] = [];
    const scores: ScoreEvent[] = [
      { student_id: "student1", course_id: "test-101", component_id: "exam", item_id: "e1", raw_score: 0, max_score: 100 },
    ];
    const finals: FinalGradeRecord[] = [];

    const diffs = recomputeGrades(mockRule, attendance, scores, finals);

    expect(diffs).toHaveLength(1);
    expect(diffs[0]?.recomputed.numeric).toBeCloseTo(0, 1);
    expect(diffs[0]?.recomputed.pass_flag).toBe(false);
  });
});
