#!/usr/bin/env tsx
import fs from 'fs/promises';
import path from 'path';

// Exit codes:
// 0 = MATCH
// 1 = MISMATCH
// 2 = ERROR

async function fileExists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch (_) {
    return false;
  }
}

async function main() {
  const [,, packPath] = process.argv;
  if (!packPath) {
    console.error('Usage: verify-evidence-pack <path-to-evidence-pack-dir>');
    process.exit(2);
  }

  const dir = path.resolve(process.cwd(), packPath);

  const required = [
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

  try {
    for (const f of required) {
      const p = path.join(dir, f);
      if (!(await fileExists(p))) {
        console.error(`Missing required file: ${f}`);
        process.exit(2);
      }
    }

    // read diff.json
    const diffRaw = await fs.readFile(path.join(dir, 'diff.json'), 'utf8');
    let diffObj: any;
    try {
      diffObj = JSON.parse(diffRaw);
    } catch (err) {
      console.error('diff.json is not valid JSON');
      process.exit(2);
    }

    const status = diffObj?.status;
    if (!status) {
      console.error('diff.json missing `status` field');
      process.exit(2);
    }

    // check manifest canonical/derived presence
    const manifestRaw = await fs.readFile(path.join(dir, 'manifest.json'), 'utf8');
    let manifest: any;
    try {
      manifest = JSON.parse(manifestRaw);
    } catch (err) {
      console.error('manifest.json is not valid JSON');
      process.exit(2);
    }
    if (!Array.isArray(manifest.canonical_files) || !Array.isArray(manifest.derived_files)) {
      console.error('manifest.json must include canonical_files and derived_files arrays');
      process.exit(2);
    }

    // check versions.json required keys
    const versionsRaw = await fs.readFile(path.join(dir, 'versions.json'), 'utf8');
    let versions: any;
    try {
      versions = JSON.parse(versionsRaw);
    } catch (err) {
      console.error('versions.json is not valid JSON');
      process.exit(2);
    }
    const requiredVersionKeys = ['evidence_pack_version', 'grade_engine_version', 'exported_at', 'app_commit'];
    for (const k of requiredVersionKeys) {
      if (!(k in versions)) {
        console.error(`versions.json missing required key: ${k}`);
        process.exit(2);
      }
    }

    if (status === 'match') {
      console.log('MATCH');
      process.exit(0);
    }

    if (status === 'mismatch' || status === 'missing_original') {
      console.log('MISMATCH');
      process.exit(1);
    }

    console.error('Unknown status in diff.json:', status);
    process.exit(2);
  } catch (err) {
    console.error('Error verifying evidence pack:', err);
    process.exit(2);
  }
}

if (require.main === module) {
  main();
}
