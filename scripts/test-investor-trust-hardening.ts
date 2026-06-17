import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TeacherAccount } from "../apps/grade-ledger-teacher-console/authStore";
import { buildDemoGradebook } from "../apps/grade-ledger-teacher-console/demoGradebook";
import {
  buildGradebookEvidencePack,
  canonicalGradebookHash,
  finalizeGradebook,
  gradebookFinalizationStatus,
  saveGradebook,
  saveGradebookWithLedger,
  verifyGradebookLedgerChain,
} from "../apps/grade-ledger-teacher-console/gradebookStore";

const teacher: TeacherAccount = {
  teacher_id: "TEACHER-INVESTOR-TRUST",
  display_name: "Investor Trust Teacher",
  department_id: "INV",
  department_name: "Investor Demo",
  role: "teacher",
  password_hash: "unused",
  password_salt: "unused",
  must_change_password: false,
  created_at: "2026-06-17T00:00:00.000Z",
  last_login_at: null,
};

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(item => canonicalJson(item)).join(",")}]`;
  }
  return `{${Object.keys(value as Record<string, unknown>)
    .sort()
    .map(
      key =>
        `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`
    )
    .join(",")}}`;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function ledgerPath(root: string, gradebookId: string): string {
  return join(root, "gradebook-ledger", `${gradebookId}.ndjson`);
}

function readLedger(root: string, gradebookId: string): Record<string, unknown>[] {
  return readFileSync(ledgerPath(root, gradebookId), "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => JSON.parse(line) as Record<string, unknown>);
}

function writeLedger(
  root: string,
  gradebookId: string,
  entries: Record<string, unknown>[]
): void {
  writeFileSync(
    ledgerPath(root, gradebookId),
    `${entries.map(entry => JSON.stringify(entry)).join("\n")}\n`,
    "utf8"
  );
}

const root = mkdtempSync(join(tmpdir(), "novara-investor-trust-"));

try {
  const gradebook = saveGradebook(buildDemoGradebook(teacher), root);
  const finalization = finalizeGradebook(gradebook, teacher, root);
  const modified = {
    ...gradebook,
    rows: gradebook.rows.map((row, index) =>
      index === 0
        ? { ...row, manual_adjustment: row.manual_adjustment + 1 }
        : row
    ),
  };
  const savedModified = saveGradebookWithLedger(
    modified,
    teacher,
    root,
    "investor_trust_test_change"
  );

  const validLedger = verifyGradebookLedgerChain(
    gradebook.profile.gradebook_id,
    root
  );
  assert.equal(validLedger.status, "VALID");
  assert.equal(validLedger.event_count, 2);
  assert.ok(validLedger.latest_entry_hash);

  const previousTamperRoot = mkdtempSync(
    join(tmpdir(), "novara-investor-trust-prev-")
  );
  try {
    const copied = saveGradebook(savedModified, previousTamperRoot);
    finalizeGradebook(copied, teacher, previousTamperRoot);
    saveGradebookWithLedger(
      {
        ...copied,
        rows: copied.rows.map((row, index) =>
          index === 0
            ? { ...row, manual_adjustment: row.manual_adjustment + 2 }
            : row
        ),
      },
      teacher,
      previousTamperRoot,
      "previous_hash_tamper_setup"
    );
    const entries = readLedger(previousTamperRoot, copied.profile.gradebook_id);
    entries[1].previous_entry_hash = "0".repeat(64);
    const { entry_hash: _entryHash, ...withoutHash } = entries[1];
    entries[1].entry_hash = sha256(canonicalJson(withoutHash));
    writeLedger(previousTamperRoot, copied.profile.gradebook_id, entries);
    const broken = verifyGradebookLedgerChain(
      copied.profile.gradebook_id,
      previousTamperRoot
    );
    assert.equal(broken.status, "BROKEN");
    assert.equal(broken.broken_at_entry_id, entries[1].entry_id);
  } finally {
    rmSync(previousTamperRoot, { recursive: true, force: true });
  }

  const contentTamperRoot = mkdtempSync(
    join(tmpdir(), "novara-investor-trust-content-")
  );
  try {
    const copied = saveGradebook(savedModified, contentTamperRoot);
    finalizeGradebook(copied, teacher, contentTamperRoot);
    const entries = readLedger(contentTamperRoot, copied.profile.gradebook_id);
    entries[0].after_hash = "1".repeat(64);
    writeLedger(contentTamperRoot, copied.profile.gradebook_id, entries);
    const broken = verifyGradebookLedgerChain(
      copied.profile.gradebook_id,
      contentTamperRoot
    );
    assert.equal(broken.status, "BROKEN");
    assert.equal(broken.broken_at_entry_id, entries[0].entry_id);
  } finally {
    rmSync(contentTamperRoot, { recursive: true, force: true });
  }

  const localOnly = gradebookFinalizationStatus(gradebook, root);
  assert.equal(localOnly.trust_status, "local_only");
  assert.equal(localOnly.checkpoint_matches, undefined);
  assert.match(
    localOnly.checkpoint_warning || "",
    /外部チェックポイント未設定/
  );

  const checkpointed = gradebookFinalizationStatus(
    gradebook,
    root,
    finalization.canonical_hash
  );
  assert.equal(checkpointed.trust_status, "checkpointed");
  assert.equal(checkpointed.checkpoint_matches, true);

  const mismatched = gradebookFinalizationStatus(
    gradebook,
    root,
    "f".repeat(64)
  );
  assert.equal(mismatched.trust_status, "local_only");
  assert.equal(mismatched.checkpoint_matches, false);
  assert.match(
    mismatched.checkpoint_warning || "",
    /外部チェックポイントhashが確定hashと一致しません/
  );

  const pack = buildGradebookEvidencePack(
    savedModified,
    root,
    finalization.canonical_hash
  );
  assert.equal(pack.gradebook_id, gradebook.profile.gradebook_id);
  assert.equal(
    pack.current_gradebook_hash,
    canonicalGradebookHash(savedModified)
  );
  assert.equal(pack.finalization_status.trust_status, "checkpointed");
  assert.equal(pack.ledger_status.status, "VALID");
  assert.ok(pack.local_limitations.some(item => item.includes("legal certificate")));
  assert.ok(pack.local_limitations.some(item => item.includes("fairness")));
  assert.ok(
    pack.recommended_external_checkpoint_instruction.includes(
      "outside the receipt/gradebook folder"
    )
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}

console.log("PASS: investor trust hardening checks passed");
