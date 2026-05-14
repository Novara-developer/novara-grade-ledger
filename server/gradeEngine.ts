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

import { makeExplanation, ruleIdForComponent, ruleIdForCourse, validateFactsInvariants } from '../shared/explanations';
import { ExplanationCode, CODE_TO_KIND } from '../shared/explanation-codes';
import type { DiffExplanation } from '../shared/explanations';

export type ComponentBreakdown = {
  component_id: string;
  original_value?: number | null;
  recomputed_value?: number | null;
  delta?: number | null;
};

export interface GradeDiff {
  // legacy fields kept for backwards compatibility
  student_id: string;
  course_id: string;
  recomputed: RecomputedGrade;
  original?: FinalGradeRecord;
  status: "match" | "mismatch" | "missing_original";

  // optional, additive fields (do not remove legacy fields)
  original_numeric?: number | null;
  recomputed_numeric?: number | null;
  original_letter?: string | null;
  recomputed_letter?: string | null;
  delta_numeric?: number | null;
  breakdowns?: ComponentBreakdown[];
  explanations?: DiffExplanation[];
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
    const breakdowns: ComponentBreakdown[] = [];
    const explanations: DiffExplanation[] = [];

    for (const comp of rule.components) {
      let compScore = 0;
  // per-component breakdown and explanations
  let compOriginalValue: number | null = null; // original per-component not stored in DB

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
            // rule violation: failed minimum attendance requirement
            compScore = 0;
            {
              const code = 'RULE_MIN_REQUIRED_RATIO_VIOLATED' as ExplanationCode;
              const facts = { componentId: comp.id, attended, maxAttendance, ratio, requiredRatio: comp.min_required_ratio };
              const msg = `Attendance ratio ${ratio.toFixed(2)} is below required ${String(comp.min_required_ratio)}`;
              const mk = makeExplanation(code, facts, msg, { weight: comp.weight });
              if (mk.ok) {
                mk.explanation.component_id = comp.id;
                mk.explanation.rule_id = ruleIdForComponent(comp.id, 'min_required_ratio');
                explanations.push(mk.explanation);
              } else {
                explanations.push({ kind: CODE_TO_KIND[code], code, facts, message: msg, impact_numeric_estimate: null, impact_confidence: 'unknown' } as any);
              }
            }
          } else {
            compScore = ratio * 100;
            {
              const code = 'RULE_ATTENDANCE_APPLIED' as ExplanationCode;
              const facts = { componentId: comp.id, attended, maxAttendance, ratio };
              const msg = `Attendance ratio applied: ${ratio.toFixed(2)}`;
              const mk = makeExplanation(code, facts, msg, { weight: comp.weight });
              if (mk.ok) {
                mk.explanation.component_id = comp.id;
                mk.explanation.rule_id = ruleIdForComponent(comp.id, 'attendance');
                explanations.push(mk.explanation);
              } else {
                explanations.push({ kind: CODE_TO_KIND[code], code, facts, message: msg, impact_numeric_estimate: null, impact_confidence: 'unknown' } as any);
              }
            }
          }
        }
      } else {
        const key = `${studentId}:${comp.id}`;
        const items = scoreIndex.get(key) || [];

          if (items.length === 0) {
          compScore = 0;
          {
            const code = 'INPUT_COMPONENT_SCORE_MISSING' as ExplanationCode;
            const facts = { componentId: comp.id };
            const msg = `No score items for component ${comp.id}`;
            const mk = makeExplanation(code, facts, msg, { weight: comp.weight });
            if (mk.ok) {
              mk.explanation.component_id = comp.id;
              mk.explanation.rule_id = ruleIdForComponent(comp.id, 'no_items');
              explanations.push(mk.explanation);
            } else {
              explanations.push({ kind: CODE_TO_KIND[code], code, facts, message: msg, impact_numeric_estimate: null, impact_confidence: 'unknown' } as any);
            }
          }
        } else {
          const percents = items.map((item) =>
            item.max_score > 0
              ? (100 * item.raw_score) / item.max_score
              : 0
          );
          percents.sort((a, b) => a - b);

          // compute effect of drop_lowest (explainable)
          const drop = comp.drop_lowest || 0;
          let avgBefore = 0;
          if (percents.length > 0) avgBefore = percents.reduce((a, b) => a + b, 0) / percents.length;

          if (drop > 0 && percents.length > drop) {
            // compute avg after removing lowest `drop` items
            const sliced = percents.slice(drop);
            const avgAfter = sliced.reduce((a, b) => a + b, 0) / sliced.length;
            compScore = avgAfter;
            {
              const code = 'RULE_DROP_LOWEST_APPLIED' as ExplanationCode;
              const facts = { componentId: comp.id, droppedCount: drop, beforeCount: percents.length, afterCount: sliced.length, avgBefore, avgAfter };
              const msg = `Dropped ${drop} lowest item(s) for ${comp.id}`;
              const mk = makeExplanation(code, facts, msg, { weight: comp.weight });
              if (mk.ok) {
                mk.explanation.component_id = comp.id;
                mk.explanation.rule_id = ruleIdForComponent(comp.id, 'drop_lowest');
                explanations.push(mk.explanation);
              } else {
                explanations.push({ kind: CODE_TO_KIND[code], code, facts, message: msg, impact_numeric_estimate: null, impact_confidence: 'unknown' } as any);
              }
            }
          } else {
            if (percents.length > 0) {
              compScore = percents.reduce((a, b) => a + b, 0) / percents.length;
            } else {
              compScore = 0;
            }
          }
        }
      }

      total += comp.weight * compScore;

      // push per-component breakdown and any explanations into accumulators
      breakdowns.push({
        component_id: comp.id,
        original_value: compOriginalValue,
        recomputed_value: Math.round(compScore * 100) / 100,
        delta: null,
      });

  // compExplanations were inlined to use shared makeExplanation; accumulated directly into `explanations`.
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
      const diffVal = Math.abs((original.final_numeric || 0) - recomputed.numeric);
      if (diffVal < 0.01 && (original.final_letter || letter) === letter) {
        status = "match";
      } else {
        status = "mismatch";
        // explanation for mismatch (original vs recomputed)
        {
          const code = 'INPUT_FINAL_RECORD_MISMATCH' as ExplanationCode;
          const facts = { originalNumeric: original.final_numeric, recomputedNumeric: recomputed.numeric };
          const msg = `Final grade differs: original ${String(original.final_numeric)} vs recomputed ${recomputed.numeric}`;
          const mk = makeExplanation(code, facts, msg, { weight: 1 });
          if (mk.ok) {
            mk.explanation.rule_id = ruleIdForCourse('final_record');
            explanations.push(mk.explanation);
          } else {
            explanations.push({ kind: CODE_TO_KIND[code], code, facts, message: msg, impact_numeric_estimate: null, impact_confidence: 'unknown' } as any);
          }
        }
      }
    }

    diffs.push({
      student_id: studentId,
      course_id: rule.course_id,
      recomputed,
      original,
      status,
      // additive fields for richer UI / explanations
      original_numeric: original?.final_numeric ?? null,
      recomputed_numeric: recomputed.numeric,
      original_letter: original?.final_letter ?? null,
      recomputed_letter: recomputed.letter,
      delta_numeric: original?.final_numeric !== undefined ? Math.round((recomputed.numeric - (original.final_numeric || 0)) * 100) / 100 : null,
      breakdowns,
      explanations,
    });
  }

  return diffs;
}
