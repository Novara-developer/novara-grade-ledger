import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TeacherAccount } from "../apps/grade-ledger-teacher-console/authStore";
import { buildDemoGradebook } from "../apps/grade-ledger-teacher-console/demoGradebook";
import {
  canonicalGradebookHash,
  finalizeGradebook,
  getGradebook,
  gradebookFinalizationStatus,
  listGradebookFinalizations,
  saveGradebook,
  saveGradebookWithLedger,
} from "../apps/grade-ledger-teacher-console/gradebookStore";

const teacher: TeacherAccount = {
  teacher_id: "TEACHER-FINALIZE",
  display_name: "Finalization Teacher",
  department_id: "HUM",
  department_name: "Humanities",
  role: "teacher",
  password_hash: "unused",
  password_salt: "unused",
  must_change_password: false,
  created_at: "2026-06-17T00:00:00.000Z",
  last_login_at: null,
};

const root = mkdtempSync(join(tmpdir(), "novara-gradebook-finalization-"));

try {
  const gradebook = saveGradebook(buildDemoGradebook(teacher), root);
  const hashA = canonicalGradebookHash(gradebook);
  const hashB = canonicalGradebookHash(JSON.parse(JSON.stringify(gradebook)));
  assert.equal(hashA, hashB, "canonical gradebook hash should be deterministic");

  const finalization = finalizeGradebook(gradebook, teacher, root);
  assert.equal(finalization.gradebook_id, gradebook.profile.gradebook_id);
  assert.equal(finalization.canonical_hash, hashA);
  assert.equal(finalization.status, "finalized");

  const snapshots = listGradebookFinalizations(
    gradebook.profile.gradebook_id,
    root
  );
  assert.equal(snapshots.length, 1, "finalization should create one snapshot");
  assert.equal(snapshots[0].finalization_id, finalization.finalization_id);

  const unchanged = getGradebook(gradebook.profile.gradebook_id, root);
  assert.ok(unchanged, "saved gradebook should be readable");
  const unchangedStatus = gradebookFinalizationStatus(unchanged, root);
  assert.equal(unchangedStatus.has_finalization, true);
  assert.equal(unchangedStatus.matches_finalized_snapshot, true);
  assert.equal(unchangedStatus.status_label, "確定済み・一致");

  const modified = {
    ...unchanged,
    rows: unchanged.rows.map((row, index) =>
      index === 0
        ? {
            ...row,
            manual_adjustment: row.manual_adjustment + 1,
          }
        : row
    ),
  };
  const savedModified = saveGradebookWithLedger(
    modified,
    teacher,
    root,
    "test_modified_after_finalization"
  );
  const modifiedStatus = gradebookFinalizationStatus(savedModified, root);
  assert.equal(modifiedStatus.has_finalization, true);
  assert.equal(modifiedStatus.matches_finalized_snapshot, false);
  assert.equal(modifiedStatus.status_label, "確定後変更あり");
  assert.notEqual(modifiedStatus.current_hash, modifiedStatus.finalized_hash);

  const ledgerText = readFileSync(
    join(
      root,
      "gradebook-ledger",
      `${gradebook.profile.gradebook_id}.ndjson`
    ),
    "utf8"
  );
  const ledgerEntries = ledgerText
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => JSON.parse(line));
  assert.equal(ledgerEntries[0].event_type, "FINALIZED");
  assert.equal(ledgerEntries[0].teacher_display_name, teacher.display_name);
  assert.equal(
    ledgerEntries[1].event_type,
    "UPDATED_AFTER_FINALIZATION",
    "saving after finalization should write a ledger entry"
  );
  assert.equal(ledgerEntries[1].teacher_display_name, teacher.display_name);
  assert.equal(
    ledgerEntries[1].previous_entry_hash,
    ledgerEntries[0].entry_hash,
    "ledger entries should be hash-chained"
  );
  assert.ok(ledgerEntries[1].entry_hash, "ledger entry hash should exist");
} finally {
  rmSync(root, { recursive: true, force: true });
}

console.log("PASS: gradebook finalization checks passed");
