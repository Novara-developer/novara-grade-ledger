/**
 * Grade computation engine
 * Implements the logic from the specification to recompute student grades
 */

export interface ComponentRule {
  id: string;
  name: string;
  weight: number;
  drop_lowest?: number;
  min_required_ratio?: number;
}

export interface GradeScale {
  pass_threshold: number;
  letter_boundaries: number[];
}

export interface CourseRule {
  course_id: string;
  title: string;
  components: ComponentRule[];
  grade_scale: GradeScale;
  version: string;
}

export interface AttendanceEvent {
  student_id: string;
  course_id: string;
  date: string;
  source: string;
}

export interface ScoreEvent {
  student_id: string;
  course_id: string;
  component_id: string;
  item_id: string;
  raw_score: number;
  max_score: number;
}

export interface FinalGradeRecord {
  student_id: string;
  course_id: string;
  final_numeric?: number;
  final_letter?: string;
  graded_by: string;
  graded_at: string;
  rule_version?: string;
}

export interface RecomputedGrade {
  student_id: string;
  course_id: string;
  numeric: number;
  letter: string;
  pass_flag: boolean;
  rule_version: string;
}

export interface GradeDiff {
  student_id: string;
  course_id: string;
  recomputed: RecomputedGrade;
  original?: FinalGradeRecord;
  status: "match" | "mismatch" | "missing_original";
}

function letterFromNumeric(score: number, scale: GradeScale): string {
  const boundaries = [...scale.letter_boundaries].sort((a, b) => a - b);
  const letters = ["F", "D", "C", "B", "A"];

  for (let i = 0; i < boundaries.length; i++) {
    if (score < boundaries[i]) {
      return letters[i];
    }
  }
  return letters[letters.length - 1];
}

function buildScoreIndex(
  scores: ScoreEvent[]
): Map<string, ScoreEvent[]> {
  const index = new Map<string, ScoreEvent[]>();
  for (const score of scores) {
    const key = `${score.student_id}:${score.component_id}`;
    if (!index.has(key)) {
      index.set(key, []);
    }
    index.get(key)!.push(score);
  }
  return index;
}

function buildAttendanceIndex(
  attendance: AttendanceEvent[]
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const event of attendance) {
    const current = counts.get(event.student_id) || 0;
    counts.set(event.student_id, current + 1);
  }
  return counts;
}

export function recomputeGrades(
  rule: CourseRule,
  attendanceEvents: AttendanceEvent[],
  scoreEvents: ScoreEvent[],
  finalRecords: FinalGradeRecord[]
): GradeDiff[] {
  const scoreIndex = buildScoreIndex(scoreEvents);
  const attendanceCounts = buildAttendanceIndex(attendanceEvents);
  const attendanceValues = Array.from(attendanceCounts.values());
  const maxAttendance = attendanceValues.length > 0 ? Math.max(...attendanceValues) : 0;

  // Collect all student IDs
  const studentIds = new Set<string>();
  attendanceCounts.forEach((_, id) => studentIds.add(id));
  scoreEvents.forEach((s) => studentIds.add(s.student_id));
  finalRecords.forEach((f) => studentIds.add(f.student_id));

  const originalByStudent = new Map<string, FinalGradeRecord>();
  for (const record of finalRecords) {
    originalByStudent.set(record.student_id, record);
  }

  const diffs: GradeDiff[] = [];

  const sortedStudentIds = Array.from(studentIds).sort();
  for (const studentId of sortedStudentIds) {
    let total = 0;

    for (const comp of rule.components) {
      let compScore = 0;

      if (comp.id === "attendance") {
        if (maxAttendance <= 0) {
          compScore = 0;
        } else {
          const attended = attendanceCounts.get(studentId) || 0;
          const ratio = attended / maxAttendance;
          if (
            comp.min_required_ratio !== undefined &&
            ratio < comp.min_required_ratio
          ) {
            compScore = 0;
          } else {
            compScore = ratio * 100;
          }
        }
      } else {
        const key = `${studentId}:${comp.id}`;
        const items = scoreIndex.get(key) || [];

        if (items.length === 0) {
          compScore = 0;
        } else {
          const percents = items.map((item) =>
            item.max_score > 0
              ? (100 * item.raw_score) / item.max_score
              : 0
          );
          percents.sort((a, b) => a - b);

          const drop = comp.drop_lowest || 0;
          if (drop > 0 && percents.length > drop) {
            percents.splice(0, drop);
          }

          if (percents.length > 0) {
            compScore =
              percents.reduce((a, b) => a + b, 0) / percents.length;
          } else {
            compScore = 0;
          }
        }
      }

      total += comp.weight * compScore;
    }

    const letter = letterFromNumeric(total, rule.grade_scale);
    const passFlag = total >= rule.grade_scale.pass_threshold;

    const recomputed: RecomputedGrade = {
      student_id: studentId,
      course_id: rule.course_id,
      numeric: Math.round(total * 100) / 100,
      letter,
      pass_flag: passFlag,
      rule_version: rule.version,
    };

    const original = originalByStudent.get(studentId);
    let status: "match" | "mismatch" | "missing_original";

    if (!original || original.final_numeric === undefined) {
      status = "missing_original";
    } else {
      const diffVal = Math.abs(
        (original.final_numeric || 0) - recomputed.numeric
      );
      if (diffVal < 0.01 && (original.final_letter || letter) === letter) {
        status = "match";
      } else {
        status = "mismatch";
      }
    }

    diffs.push({
      student_id: studentId,
      course_id: rule.course_id,
      recomputed,
      original,
      status,
    });
  }

  return diffs;
}
