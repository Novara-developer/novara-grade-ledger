#!/usr/bin/env tsx
import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { execSync } from 'child_process';
import { getCourseRule, getAttendanceEvents, getScoreEvents, getFinalGradeRecords, computeGradeDiffs } from '../server/db';
import { recomputeGrades } from '../server/gradeEngine';

export async function exportEvidencePack(courseId: string, studentId: string, outDir?: string) {
  const now = new Date();
  const base = outDir
    ? path.resolve(process.cwd(), outDir)
    : path.resolve(process.cwd(), `evidence-pack-${courseId}-${studentId}-${now.getTime()}`);

  await fs.mkdir(base, { recursive: true });

  // manifest with canonical / derived file lists
  const manifest = {
    course_id: courseId,
    student_id: studentId,
    exported_at: now.toISOString(),
    tool: 'novara-grade-ledger',
    format_version: '1',
    canonical_files: ['rule.json', 'attendance.json', 'scores.json', 'finals.json', 'diff.json'],
    derived_files: ['explanation.json', 'README.md', 'versions.json'],
  };

  // Gather data from DB (best-effort; functions may return undefined/null)
  const rule = (await getCourseRule(courseId)) ?? null;
  const attendance = (await getAttendanceEvents(courseId)) ?? [];
  const scores = (await getScoreEvents(courseId)) ?? [];
  const finals = (await getFinalGradeRecords(courseId)) ?? [];

  // Compute diffs using server grade engine
  let diffs = [] as any[];
  try {
    // server/db.computeGradeDiffs returns a structure with rule/events; we can call recomputeGrades directly
    diffs = recomputeGrades(
      // adapt shape if necessary: server/gradeEngine expects CourseRule
      rule as any,
      attendance as any,
      scores as any,
      finals as any
    );
  } catch (err) {
    // best-effort: leave diffs empty
    diffs = [];
  }

  // pick the single student's diff if present
  const studentDiff = diffs.find((d) => d.student_id === studentId) ?? null;

  // explanation - from studentDiff.explanations if present
  const explanations = (studentDiff && (studentDiff.explanations || [])) ?? [];

  // versions metadata - required keys
  let gitCommit = 'unknown';
  try {
    gitCommit = (execSync('git rev-parse --short HEAD') || '').toString().trim();
  } catch (err) {
    // best-effort: leave unknown
  }

  const versions = {
    grade_engine_version: 'v0',
    evidence_pack_version: 'v0',
    exported_at: now.toISOString(),
    app_commit: gitCommit,
    exporter: 'v0',
  };

  // write files
  await Promise.all([
  fs.writeFile(path.join(base, 'manifest.json'), JSON.stringify(manifest, null, 2)),
    fs.writeFile(path.join(base, 'rule.json'), JSON.stringify(rule, null, 2)),
    fs.writeFile(path.join(base, 'attendance.json'), JSON.stringify(attendance, null, 2)),
    fs.writeFile(path.join(base, 'scores.json'), JSON.stringify(scores, null, 2)),
    fs.writeFile(path.join(base, 'finals.json'), JSON.stringify(finals, null, 2)),
    fs.writeFile(path.join(base, 'diff.json'), JSON.stringify(studentDiff, null, 2)),
    fs.writeFile(path.join(base, 'explanation.json'), JSON.stringify(explanations, null, 2)),
  fs.writeFile(path.join(base, 'versions.json'), JSON.stringify(versions, null, 2)),
    fs.writeFile(path.join(base, 'README.md'), `Evidence pack for course ${courseId} / student ${studentId}\nGenerated: ${now.toISOString()}\nFiles:\n- manifest.json\n- rule.json\n- attendance.json\n- scores.json\n- finals.json\n- diff.json\n- explanation.json\n- versions.json\n`),
  ]);

  return base;
}

// CLI
if (require.main === module) {
  (async () => {
    const [,, courseId, studentId, outDir] = process.argv;
    if (!courseId || !studentId) {
      console.error('Usage: export-evidence-pack <courseId> <studentId> [outDir]');
      process.exit(2);
    }

    try {
      const dir = await exportEvidencePack(courseId, studentId, outDir);
      console.log('Exported evidence pack to', dir);
      process.exit(0);
    } catch (err) {
      console.error('Failed to export evidence pack:', err);
      process.exit(2);
    }
  })();
}
