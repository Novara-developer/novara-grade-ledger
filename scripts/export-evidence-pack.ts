#!/usr/bin/env tsx
import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { execSync } from 'child_process';
import {
  getCourseRule,
  getAttendanceEvents,
  getScoreEvents,
  getFinalGradeRecords,
} from '../server/db';
import { createHash } from 'crypto';
import { recomputeGrades } from '../server/gradeEngine';

function fail(message: string): never {
  console.error(`Failed to export evidence pack: ${message}`);
  process.exit(2);
}

export async function exportEvidencePack(
  courseId: string,
  studentId: string,
  outDir?: string
): Promise<string> {
  const now = new Date();
  const base = outDir
    ? path.resolve(process.cwd(), outDir)
    : path.resolve(
        process.cwd(),
        `evidence-pack-${courseId}-${studentId}-${now.getTime()}`
      );

  const rule = (await getCourseRule(courseId)) ?? null;
  const attendance = (await getAttendanceEvents(courseId)) ?? [];
  const scores = (await getScoreEvents(courseId)) ?? [];
  const finals = (await getFinalGradeRecords(courseId)) ?? [];

  if (!rule) {
    throw new Error(`course rule not found for course_id=${courseId}`);
  }

  if (rule.course_id !== courseId) {
    throw new Error(
      `rule.course_id ${rule.course_id} does not match requested course_id ${courseId}`
    );
  }

  const diffs = recomputeGrades(rule, attendance, scores, finals);
  const studentDiff =
    diffs.find(
      (diff) => diff.student_id === studentId && diff.course_id === courseId
    ) ?? null;

  if (!studentDiff) {
    throw new Error(
      `student diff not found after recomputation for course_id=${courseId} student_id=${studentId}`
    );
  }

  const explanations = studentDiff.explanations ?? [];

  let gitCommit = 'unknown';
  try {
    gitCommit = execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    gitCommit = 'unknown';
  }

  const manifest = {
    course_id: courseId,
    student_id: studentId,
    exported_at: now.toISOString(),
    tool: 'novara-grade-ledger',
    format_version: '1',
    canonical_files: [
      'rule.json',
      'attendance.json',
      'scores.json',
      'finals.json',
      'diff.json',
    ],
    derived_files: ['explanation.json', 'README.md', 'versions.json'],
  };

  const versions = {
    grade_engine_version: rule.version,
    evidence_pack_version: 'v0',
    exported_at: now.toISOString(),
    app_commit: gitCommit,
    exporter: 'v0',
  };

  // stable JSON / digest helpers (kept minimal and compatible with verifier)
  function stableJson(value: unknown): string | undefined {
    if (value === undefined) return undefined;
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) {
      return `[${value.map((item) => stableJson(item) ?? 'null').join(',')}]`;
    }
    const obj = value as Record<string, unknown>;
    const parts: string[] = [];
    for (const key of Object.keys(obj).sort()) {
      const encodedValue = stableJson(obj[key]);
      if (encodedValue !== undefined) {
        parts.push(`${JSON.stringify(key)}:${encodedValue}`);
      }
    }
    return `{${parts.join(',')}}`;
  }

  function digestStable(value: unknown): string {
    const encoded = stableJson(value);
    if (encoded === undefined) throw new Error('cannot digest undefined value');
    return createHash('sha256').update(encoded).digest('hex');
  }

  // compute canonical file digests
  const canonicalFileDigests: Record<string, string> = {
    'rule.json': `sha256:${digestStable(rule as any)}`,
    'attendance.json': `sha256:${digestStable(attendance as any)}`,
    'scores.json': `sha256:${digestStable(scores as any)}`,
    'finals.json': `sha256:${digestStable(finals as any)}`,
    'diff.json': `sha256:${digestStable(studentDiff as any)}`,
  };

  // attach to versions object
  (versions as any).canonical_file_digests = canonicalFileDigests;

  await fs.mkdir(base, { recursive: true });

  await Promise.all([
    fs.writeFile(path.join(base, 'manifest.json'), JSON.stringify(manifest, null, 2)),
    fs.writeFile(path.join(base, 'rule.json'), JSON.stringify(rule, null, 2)),
    fs.writeFile(path.join(base, 'attendance.json'), JSON.stringify(attendance, null, 2)),
    fs.writeFile(path.join(base, 'scores.json'), JSON.stringify(scores, null, 2)),
    fs.writeFile(path.join(base, 'finals.json'), JSON.stringify(finals, null, 2)),
    fs.writeFile(path.join(base, 'diff.json'), JSON.stringify(studentDiff, null, 2)),
    fs.writeFile(path.join(base, 'explanation.json'), JSON.stringify(explanations, null, 2)),
    fs.writeFile(path.join(base, 'versions.json'), JSON.stringify(versions, null, 2)),
    fs.writeFile(
      path.join(base, 'README.md'),
      [
        `Evidence pack for course ${courseId} / student ${studentId}`,
        `Generated: ${now.toISOString()}`,
        '',
        'Verifier:',
        'pnpm evidence:verify <this-directory>',
        '',
        'Files:',
        '- manifest.json',
        '- rule.json',
        '- attendance.json',
        '- scores.json',
        '- finals.json',
        '- diff.json',
        '- explanation.json',
        '- versions.json',
        '',
      ].join('\n')
    ),
  ]);

  return base;
}

if (require.main === module) {
  const [, , courseId, studentId, outDir] = process.argv;

  if (!courseId || !studentId) {
    fail('usage: export-evidence-pack <courseId> <studentId> [outDir]');
  }

  exportEvidencePack(courseId, studentId, outDir)
    .then((dir) => {
      console.log('Exported evidence pack to', dir);
      process.exit(0);
    })
    .catch((err) => {
      fail(err instanceof Error ? err.message : String(err));
    });
}
