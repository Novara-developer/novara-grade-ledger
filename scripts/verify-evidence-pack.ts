#!/usr/bin/env tsx
import fs from 'fs/promises';
import path from 'path';
import { createHash } from 'crypto';
import { recomputeGrades } from '../server/gradeEngine';
import type {
  AttendanceEvent,
  CourseRule,
  FinalGradeRecord,
  ScoreEvent,
} from '../server/gradeEngine';

const EXIT_MATCH = 0;
const EXIT_MISMATCH = 1;
const EXIT_ERROR = 2;

function failError(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(EXIT_ERROR);
}

function failMismatch(message: string): never {
  console.log('MISMATCH');
  console.error(`REASON: ${message}`);
  process.exit(EXIT_MISMATCH);
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson<T>(dir: string, fileName: string): Promise<T> {
  const filePath = path.join(dir, fileName);
  let raw: string;

  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch {
    failError(`cannot read ${fileName}`);
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    failError(`${fileName} is not valid JSON`);
  }
}

function stableJson(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }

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

  if (encoded === undefined) {
    failError('cannot digest undefined value');
  }

  return createHash('sha256').update(encoded).digest('hex');
}

function assertArray(value: unknown, name: string): void {
  if (!Array.isArray(value)) {
    failError(`${name} must be an array`);
  }
}

function assertObject(value: unknown, name: string): void {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    failError(`${name} must be an object`);
  }
}

async function main() {
  const packPath = process.argv[2];

  if (!packPath) {
    failError('usage: verify-evidence-pack <path-to-evidence-pack-dir>');
  }

  const dir = path.resolve(process.cwd(), packPath);

  const requiredFiles = [
    'manifest.json',
    'rule.json',
    'attendance.json',
    'scores.json',
    'finals.json',
    'diff.json',
    'explanation.json',
    'versions.json',
    'README.md',
  ];

  for (const fileName of requiredFiles) {
    if (!(await fileExists(path.join(dir, fileName)))) {
      failError(`missing required file: ${fileName}`);
    }
  }

  const manifest = await readJson<Record<string, unknown>>(dir, 'manifest.json');
  assertObject(manifest, 'manifest.json');

  const canonicalFiles = manifest.canonical_files;
  const derivedFiles = manifest.derived_files;

  assertArray(canonicalFiles, 'manifest.canonical_files');
  assertArray(derivedFiles, 'manifest.derived_files');

  // require exact canonical files list
  const expectedCanonical = ['rule.json','attendance.json','scores.json','finals.json','diff.json'];
  // check exact equality (same length and same items in same order)
  if (!Array.isArray(canonicalFiles) || canonicalFiles.length !== expectedCanonical.length || !expectedCanonical.every((v, i) => canonicalFiles[i] === v)) {
    failMismatch(`manifest.canonical_files does not match expected list ${JSON.stringify(expectedCanonical)}`);
  }

  const courseId = manifest.course_id;
  const studentId = manifest.student_id;

  if (typeof courseId !== 'string' || courseId.length === 0) {
    failError('manifest.course_id must be a non-empty string');
  }

  if (typeof studentId !== 'string' || studentId.length === 0) {
    failError('manifest.student_id must be a non-empty string');
  }

  const versions = await readJson<Record<string, unknown>>(dir, 'versions.json');
  assertObject(versions, 'versions.json');

  for (const key of ['evidence_pack_version', 'grade_engine_version', 'exported_at', 'app_commit']) {
    if (!(key in versions)) {
      failError(`versions.json missing required key: ${key}`);
    }
  }

  const rule = await readJson<CourseRule | null>(dir, 'rule.json');

  if (!rule) {
    failError('rule.json is null');
  }

  if (rule.course_id !== courseId) {
    failMismatch(`rule.course_id ${rule.course_id} does not match manifest.course_id ${courseId}`);
  }

  const attendance = await readJson<AttendanceEvent[]>(dir, 'attendance.json');
  const scores = await readJson<ScoreEvent[]>(dir, 'scores.json');
  const finals = await readJson<FinalGradeRecord[]>(dir, 'finals.json');
  const exportedDiff = await readJson<Record<string, unknown> | null>(dir, 'diff.json');

  if (!exportedDiff) {
    failMismatch('diff.json is null');
  }

  if (exportedDiff.student_id !== studentId) {
    failMismatch(`diff.student_id ${String(exportedDiff.student_id)} does not match manifest.student_id ${studentId}`);
  }

  if (exportedDiff.course_id !== courseId) {
    failMismatch(`diff.course_id ${String(exportedDiff.course_id)} does not match manifest.course_id ${courseId}`);
  }

  const recomputedDiffs = recomputeGrades(rule, attendance, scores, finals);
  const recomputedDiff = recomputedDiffs.find((diff) => diff.student_id === studentId && diff.course_id === courseId);

  if (!recomputedDiff) {
    failMismatch('student diff cannot be recomputed from canonical files');
  }

  const exportedDigest = digestStable(exportedDiff);
  const recomputedDigest = digestStable(recomputedDiff);

  if (exportedDigest !== recomputedDigest) {
    failMismatch(`diff digest mismatch exported=${exportedDigest} recomputed=${recomputedDigest}`);
  }

  // If exporter provided canonical file digests, verify them now
  const maybeDigests = (versions as any).canonical_file_digests;
  if (maybeDigests && typeof maybeDigests === 'object') {
    const mapping = maybeDigests as Record<string,string>;
    const filesToCheck = ['rule.json','attendance.json','scores.json','finals.json','diff.json'];
    for (const fname of filesToCheck) {
      if (!(fname in mapping)) {
        failMismatch(`versions.json missing canonical_file_digests entry for ${fname}`);
      }
    }

    // compute and compare
    const computed: Record<string,string> = {
      'rule.json': `sha256:${digestStable(rule)}`,
      'attendance.json': `sha256:${digestStable(attendance)}`,
      'scores.json': `sha256:${digestStable(scores)}`,
      'finals.json': `sha256:${digestStable(finals)}`,
      'diff.json': `sha256:${digestStable(exportedDiff)}`,
    };

    for (const k of Object.keys(computed)) {
      if (mapping[k] !== computed[k]) {
        failMismatch(`canonical file digest mismatch for ${k} expected=${String(mapping[k])} got=${computed[k]}`);
      }
    }
  }

  const packDigest = digestStable({
    manifest,
    rule,
    attendance,
    scores,
    finals,
    diff: exportedDiff,
    versions,
  });

  console.log('MATCH');
  console.log(`PACK_DIGEST sha256:${packDigest}`);
  process.exit(EXIT_MATCH);
}

main().catch((err) => {
  console.error('ERROR:', err);
  process.exit(EXIT_ERROR);
});
