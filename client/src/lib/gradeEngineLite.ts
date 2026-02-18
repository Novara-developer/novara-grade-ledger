// Lightweight client-side grade engine for demo mode
// NOTE: This implementation is intended to match server/gradeEngine.ts's
// recomputeGrades behaviour as closely as possible. Key points:
// - Uses the same component iteration and weighting logic.
// - drop_lowest is applied only when drop > 0 and there are more items than drop.
// - min_required_ratio on the attendance component sets component score to 0 if
//   attendance ratio < min_required_ratio.
// - Rounding: recomputed numeric is rounded via Math.round(total * 100) / 100.
// - The function does not mutate the incoming `rule` object. If component
//   weights do not sum to 1.0, this code will log a console.warn but will NOT
//   alter weights (to keep behaviour identical to server). Prefer validating
//   weights on save (UI) so inputs match server expectations.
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
  version?: string;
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
    if (score < boundaries[i]) return letters[i];
  }
  return letters[letters.length - 1];
}

function buildScoreIndex(scores: ScoreEvent[]): Map<string, ScoreEvent[]> {
  const index = new Map<string, ScoreEvent[]>();
  for (const score of scores) {
    const key = `${score.student_id}:${score.component_id}`;
    if (!index.has(key)) index.set(key, []);
    index.get(key)!.push(score);
  }
  return index;
}

function buildAttendanceIndex(attendance: AttendanceEvent[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ev of attendance) {
    const cur = counts.get(ev.student_id) || 0;
    counts.set(ev.student_id, cur + 1);
  }
  return counts;
}

export function recomputeGrades(
  rule: CourseRule,
  attendanceEvents: AttendanceEvent[],
  scoreEvents: ScoreEvent[],
  finalRecords: FinalGradeRecord[]
): GradeDiff[] {
  // Check weight sum and warn if it doesn't equal ~1.0. Server does not alter
  // weights; UI should prevent invalid weights. We mirror that behaviour and
  // only warn here so outputs remain comparable.
  try {
    const weightSum = rule.components.reduce((s, c) => s + (Number(c.weight) || 0), 0);
    if (Math.abs(weightSum - 1.0) > 1e-6) {
      // eslint-disable-next-line no-console
      console.warn(`gradeEngineLite: component weights sum to ${weightSum} (expected 1.0)`);
    }
  } catch (e) {
    // ignore
  }
  const scoreIndex = buildScoreIndex(scoreEvents);
  const attendanceCounts = buildAttendanceIndex(attendanceEvents);
  const attendanceValues = Array.from(attendanceCounts.values());
  const maxAttendance = attendanceValues.length > 0 ? Math.max(...attendanceValues) : 0;

  const studentIds = new Set<string>();
  attendanceCounts.forEach((_, id) => studentIds.add(id));
  scoreEvents.forEach((s) => studentIds.add(s.student_id));
  finalRecords.forEach((f) => studentIds.add(f.student_id));

  const originalByStudent = new Map<string, FinalGradeRecord>();
  for (const rec of finalRecords) originalByStudent.set(rec.student_id, rec);

  const diffs: GradeDiff[] = [];

  const sortedStudentIds = Array.from(studentIds).sort();
  for (const studentId of sortedStudentIds) {
    let total = 0;

    for (const comp of rule.components) {
      let compScore = 0;
      if (comp.id === "attendance") {
        if (maxAttendance <= 0) compScore = 0;
        else {
          const attended = attendanceCounts.get(studentId) || 0;
          const ratio = attended / maxAttendance;
          if (comp.min_required_ratio !== undefined && ratio < comp.min_required_ratio) compScore = 0;
          else compScore = ratio * 100;
        }
      } else {
        const key = `${studentId}:${comp.id}`;
        const items = scoreIndex.get(key) || [];
        if (items.length === 0) compScore = 0;
        else {
          const percents = items.map((it) => (it.max_score > 0 ? (100 * it.raw_score) / it.max_score : 0));
          percents.sort((a, b) => a - b);
          const drop = comp.drop_lowest || 0;
          if (drop > 0 && percents.length > drop) percents.splice(0, drop);
          if (percents.length > 0) compScore = percents.reduce((a, b) => a + b, 0) / percents.length;
          else compScore = 0;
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
    } as any;

    const original = originalByStudent.get(studentId);
    let status: "match" | "mismatch" | "missing_original";
    if (!original || original.final_numeric === undefined) status = "missing_original";
    else {
      const diffVal = Math.abs((original.final_numeric || 0) - recomputed.numeric);
      if (diffVal < 0.01 && (original.final_letter || letter) === letter) status = "match";
      else status = "mismatch";
    }

    diffs.push({ student_id: studentId, course_id: rule.course_id, recomputed, original, status });
  }

  return diffs;
}

export function getDemoEvents(courseId: string) {
  const attendance_events: AttendanceEvent[] = [
    { student_id: "s123456", course_id: courseId, date: "2026-01-10", source: "demo" },
    { student_id: "s123456", course_id: courseId, date: "2026-01-17", source: "demo" },
    { student_id: "s999999", course_id: courseId, date: "2026-01-10", source: "demo" },
    { student_id: "s999999", course_id: courseId, date: "2026-01-17", source: "demo" },
  ];

  const score_events: ScoreEvent[] = [
    { student_id: "s123456", course_id: courseId, component_id: "quiz", item_id: "q1", raw_score: 8, max_score: 10 },
    { student_id: "s123456", course_id: courseId, component_id: "quiz", item_id: "q2", raw_score: 8, max_score: 10 },
    { student_id: "s999999", course_id: courseId, component_id: "quiz", item_id: "q1", raw_score: 7, max_score: 10 },
    { student_id: "s999999", course_id: courseId, component_id: "quiz", item_id: "q2", raw_score: 7, max_score: 10 },
    { student_id: "s123456", course_id: courseId, component_id: "mid", item_id: "m1", raw_score: 7, max_score: 10 },
    { student_id: "s999999", course_id: courseId, component_id: "mid", item_id: "m1", raw_score: 7, max_score: 10 },
    { student_id: "s123456", course_id: courseId, component_id: "final", item_id: "f1", raw_score: 5, max_score: 10 },
    { student_id: "s999999", course_id: courseId, component_id: "final", item_id: "f1", raw_score: 5, max_score: 10 },
  ];

  const final_records: FinalGradeRecord[] = [
    {
      student_id: "s123456",
      course_id: courseId,
      final_numeric: 90,
      final_letter: "A",
      graded_by: "demo",
      graded_at: new Date().toISOString(),
      rule_version: "demo-v1",
    },
  ];

  return { attendance_events, score_events, final_records };
}
