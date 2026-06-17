# Novara Grade Ledger

Novara Grade Ledger is an education-focused prototype of Novara Evidence OS.

It turns grading decisions into verifiable receipts, recomputes MATCH or MISMATCH, and detects tampered receipt records.

## Core Claim

Novara does not prove that a grade is fair.

Novara does not prove that a teacher is wrong.

Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

## What This Prototype Does

This prototype can:

- read course rules, scores, and declared final grades
- recompute final grades
- detect MATCH or MISMATCH
- generate Decision Receipt JSON files
- verify an existing receipt
- detect tampered receipt records
- verify a local demo issuer signature
- run an automated test suite

Current v0.1 receipts use `declared_result`, `computed_result`, `verdict.result`, `verdict.fail_codes`, `verifier_execution`, `transparency_log_inclusion`, and receipt digest fields.

The legacy signed-receipt flow uses schema `0.1.1`. The v0.1.5 teacher-rules demo below uses the portable `grade_ledger` receipt contract.

## v0.1.5 Teacher-Defined Rules Demo

v0.1.5 is the teacher-readable Grade Ledger demo. It keeps the existing grading engine and adds:

- a clear teacher policy at `data/grade-ledger-v0-1-5/teacher-rule.json`
- one tamper-evident receipt per student
- a digest-linked human review sidecar when teacher judgment changed the score
- an offline verifier that recomputes the total and letter grade
- a plain-text explanation of why each grade was assigned

No network connection, API key, or AI service is used.

Generate the demo receipts, review sidecars, tampered examples, and summaries:

```bash
pnpm run demo:grade:v0.1.5
```

Verify the valid reviewed sample:

```bash
pnpm run verify:grade:v0.1.5 -- out/grade-ledger-v0-1-5-demo/receipts/STUDENT_B.json out/grade-ledger-v0-1-5-demo/review-sidecars/STUDENT_B.json
```

Expected first line: `MATCH`.

Verify the intentionally tampered receipt against the original review sidecar:

```bash
pnpm run verify:grade:v0.1.5 -- out/grade-ledger-v0-1-5-demo/tampered/STUDENT_B-receipt-tampered.json out/grade-ledger-v0-1-5-demo/review-sidecars/STUDENT_B.json
```

Expected first line: `MISMATCH`. The command exits with status 1 because alteration was detected. Its fail codes include `FAIL_RECEIPT_DIGEST_MISMATCH` and `FAIL_TOTAL_MISMATCH`.

Read the teacher-facing explanation:

```bash
cat out/grade-ledger-v0-1-5-demo/summaries/STUDENT_B.txt
```

Run all focused v0.1.5 demo checks:

```bash
pnpm run test:grade:v0.1.5
```

## v0.1.5 Teacher Input Console

Open the local teacher proof console:

```bash
pnpm run console:grade:v0.1.5
```

Then visit `http://127.0.0.1:4175`. The console runs on loopback only, uses demo data, and makes no external API or network-service calls.

The receipt answers what rule was used, which scores and adjustments produced the total, and which letter-grade threshold applied. The sidecar records who reviewed teacher judgment and what changed. The verifier then recomputes those claims and checks every digest. A normal spreadsheet can show cells and formulas, but it usually does not bind the policy, inputs, review record, and final decision into independently verifiable tamper evidence.

## Run the Demo

```bash
npm run demo:grade
```

The demo will:

1. generate receipts from sample grade data
2. verify a valid MATCH receipt
3. verify an original MISMATCH receipt
4. create a tampered receipt
5. detect the tampered receipt as MISMATCH

## Run the Tests

```bash
npm run test:grade
```

Expected output:

```text
NOVARA GRADE LEDGER TESTS

MATCH receipt: MATCH
Original mismatch receipt: MISMATCH
Tampered receipt: MISMATCH
Signature tampered receipt: MISMATCH

PASS: all grade ledger checks passed
```

## Deterministic Auditor Pack

v0.1.2 adds a deterministic auditor pack flow for the local prototype. It uses `NOVARA_FIXED_TIME_UTC=2026-05-26T00:00:00.000Z` for generated receipt timestamps, verifier execution timestamps, transparency log inclusion timestamps, manifest timestamps, release attestation timestamps, and package file modification times.

```bash
npm run pack:auditor:v0.1.2
npm run test:auditor-pack:v0.1.2
```

The verification command builds the v0.1.2 auditor pack twice from clean output paths and confirms both ZIP SHA-256 hashes match.

## Generate Receipts

```bash
npm run verify:grade
```

Generated receipts are written to:

```text
out/grade-ledger/
```

## v0.1.8 Teacher Console Records and Policy Profiles

The Teacher Console remains local-only on `127.0.0.1` and preserves the
v0.1.5 receipt generation and verifier semantics. v0.1.8 adds teacher-defined
policy profiles, local student records, index search, and a visible language
selector for Japanese, English, and Traditional Chinese.

## v0.2.0 Gradebook Ledger Phase 1

v0.2.0 starts the class-level Gradebook Ledger layer on top of the existing
per-student Receipt flow. Teachers can create or select a class/course policy,
build a roster, define grade components such as attendance, participation,
quizzes, midterm, final exam, assignments, penalties, and adjustments, enter
scores in a class table, browse gradebooks by academic year, department, class,
course, component, or student, and generate an individual Receipt from a
gradebook row.

Gradebook row Receipts preserve the v0.1.5 receipt/verifier semantics. In Phase
1, the Receipt records the current aggregate score, while the full class
component breakdown is stored locally in `local_metadata.json`. The Receipt is
evidence of the recorded calculation path, not proof that a final grade is
correct.

TRONClassは授業管理・教材・課題・点数表示のLMSです。
NovaraはTRONClassを置き換えるものではありません。
Novaraは、点数の理由、計算過程、欠席・遅延・手動調整の影響を、先生と学生が確認しやすい形で記録する補助レイヤーです。

TRONClassは点数を見る場所。
Novaraは点数の理由と現在地を確認する場所。

```bash
npm run console:grade:v0.1.5
```

Open `http://127.0.0.1:4175`, then:

1. Select a saved grading policy or define a policy for the course, subject,
   assignment, grading items, operational rules, and grade thresholds.
2. Save the policy locally before entering student scores.
3. Enter the student reference, item scores, late days, manual adjustment, and
   teacher review note.
4. Generate the receipt and review the localized verification result.
5. Save the student record or download `receipt.json`,
   `human_review_note.json`, and `student_summary.txt` directly.
6. Search saved records by student, course, assignment, subject, grade, or
   verification result. Select a result to download its saved artifacts.
7. Use **Export All Records Index** to download the local JSON index.

Novara does not define the grading policy. The teacher defines the policy.
Novara records and verifies its application.

All console data remains on the local machine under:

```text
out/teacher-console-store/policies/
out/teacher-console-store/gradebooks/
out/teacher-console-store/records/
out/teacher-console-store/index.json
```

No external API, cloud storage, external database, analytics, telemetry, or
non-loopback service is used.

## v0.2.1 Teacher Demo Script

v0.2.1 adds a teacher-demo mode for showing the Gradebook Ledger as a local
teaching-support layer with ready-to-use class data, student progress, Receipt
generation, and local teacher feedback capture.

TRONClassは点数を見る場所。
Novaraは点数の理由と現在地を確認する場所です。

Run the local console:

```bash
npm run console:grade:demo
```

Open `http://127.0.0.1:4175`, then:

1. Start console.
2. Login.
3. Click **Create demo class** / **デモ用クラスを作成**.
4. Show the class summary cards.
5. Click a student row.
6. Show current score and the required-score helper.
7. Generate Receipt.
8. Explain the TRONClass difference.
9. Ask for teacher feedback.

## v0.2.2 Gradebook Finalization

v0.2.2 adds a teacher-facing finalization flow for class-wide gradebooks.
**Finalize gradebook** creates a local snapshot of the gradebook profile,
components, roster, and rows, then stores a deterministic canonical hash under
`out/teacher-console-store/gradebook-finalizations/`.

**Verify finalized state** compares the current gradebook hash with the latest
finalized snapshot hash. If they differ, Novara reports a post-finalization
change with the status label `確定後変更あり` and asks the teacher or reviewer to
check the change history.

Post-finalization saves and Receipt generation append local hash-chained ledger
entries under `out/teacher-console-store/gradebook-ledger/`.

TRONClassは点数を見る場所。
Novaraは点数の理由を残し、確定後に変わったか検算する場所です。

This is a local verification record, not a legal certificate. It does not
guarantee grade correctness, fairness, or legal validity. It helps teachers and
reviewers check whether the gradebook changed after finalization.

## v0.2.3 Investor Trust Hardening

v0.2.3 makes the investor demo trust boundary visible without overclaiming.
Novara records why a score was produced, verifies whether the current gradebook
matches the finalized snapshot, verifies local ledger chain consistency, and can
compare the finalized hash against an external checkpoint to reduce the ability
to silently rewrite local history.

Finalization status now includes `trust_status`:

- `local_only`: Novara only has local files and local verification records.
- `checkpointed`: the pasted external checkpoint hash matches the finalized
  gradebook hash.

An external checkpoint is a copy of the finalized hash saved outside the
receipt/gradebook folder. For example, a teacher or reviewer can copy the
checkpoint hash after finalization and save it in another system, email, or
document store. Later verification compares that external value with the local
finalized hash.

Ledger chain verification reads
`out/teacher-console-store/gradebook-ledger/<gradebook_id>.ndjson` and checks
that each entry hash matches the canonical entry content, each
`previous_entry_hash` points to the previous entry hash, and the first entry has
`previous_entry_hash: null`. This verifies local history consistency, but it
does not prevent rewriting all local files together.

Evidence Pack Export downloads
`novara-evidence-pack-<gradebook_id>.json` with the generated timestamp,
course/class metadata, latest finalization, finalization status, ledger status,
current gradebook hash, local limitations, and the recommended external
checkpoint instruction.

Investor demo path:

1. デモ用クラスを作成
2. 成績表を確定
3. 確定状態を検算
4. チェックポイントhashを外部保存
5. 点数を1つ変更して保存
6. もう一度検算
7. 証拠パックを出力

TronClassは点数を見る場所。
Novaraは点数の理由を残し、確定後に変わったか検算し、外部checkpointで逃げ道を減らす場所です。

v0.2.3 is not a legal certificate. It does not prove fairness or final grade
correctness. It does not provide tamper-proof security or a blockchain-level
guarantee.

Teacher feedback is stored locally as JSON under:

```text
out/teacher-console-store/feedback/
```

NovaraはTRONClassを置き換えるものではありません。TRONClassやExcelの
点数を、先生と学生が説明・確認しやすい形にする補助レイヤーです。

## Verify One Receipt

```bash
npm run verify:receipt -- out/grade-ledger/GRADE-ITM101-STUDENT001.json
```

## Key Files

```text
shared/gradeLedgerEngine.ts
scripts/verify-grade-ledger.ts
scripts/verify-receipt.ts
scripts/test-grade-ledger.ts
scripts/demo-grade-ledger.sh
data/sample-grade-ledger.json
docs/grade-ledger/novara_grade_ledger_receipt_v0_1.md
docs/grade-ledger/working_prototype_status_v0_1.md
docs/grade-ledger/release_v0_1.md
docs/incident-cards/novara_incident_card_v0_2_unitedhealth_navihealth.md
docs/regulatory-bridge/novara_regulatory_bridge_v0_1.md
```

## What Novara Is Not

Novara is not a legal compliance guarantee.

Novara is not an ISO/IEC 42001 certifier.

Novara is not a notified body under the EU AI Act.

Novara does not replace teacher judgment, audit judgment, legal advice, or regulatory approval.

Novara only verifies procedural evidence: whether a specific decision receipt matches the declared rules, inputs, checks, verifier result, and tamper-evident record.

## Current Status

Status: working CLI prototype

Confirmed:

- demo passes
- tests pass
- MATCH receipt verifies as MATCH
- original mismatch receipt verifies as MISMATCH
- tampered receipt verifies as MISMATCH
- receipt field tampering without re-signing returns `FAIL_RECEIPT_SIGNATURE_INVALID`
