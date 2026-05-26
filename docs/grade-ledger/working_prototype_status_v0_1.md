# Novara Grade Ledger Working Prototype Status v0.1

Status: Working CLI prototype

Date: 2026-05-26

## What works

Novara Grade Ledger can now:

- read sample course rules, scores, and declared final grades
- recompute final grades
- generate Decision Receipt JSON files
- detect MATCH and MISMATCH
- verify an existing receipt
- detect tampered receipt records
- verify a local demo issuer signature
- run an automated test suite
- run a complete demo script

## Current receipt schema

The working v0.1 implementation emits receipts with these main fields:

- `receipt_type`
- `schema_version`
- `domain`
- `decision_id`
- `course_ref`
- `student_ref`
- `decision_time_utc`
- `course_rule_digest`
- `score_digest`
- `final_grade_digest`
- `computed_result`
- `declared_result`
- `checks`
- `verdict.result`
- `verdict.fail_codes`
- `issuer`
- `policy_of_record`
- `por_digest`
- `receipt_signature`
- `verifier_execution`
- `transparency_log_inclusion`

Current `schema_version` is `0.1.1`. `policy_of_record` means Policy of Record in Novara and records the course rule and verifier build used for the receipt. The local demo issuer signature signs the receipt core fields, `schema_version`, `issuer`, `policy_of_record`, and `por_digest`; it excludes `receipt_signature`, `verifier_execution`, and `transparency_log_inclusion`.

The current receipt schema does not include `grading_policy`, `declared_inputs`, or top-level `attendance_digest`.

## Confirmed commands

### Test

Command:

~~~bash
npm run test:grade
~~~

Confirmed result:

~~~text
NOVARA GRADE LEDGER TESTS

MATCH receipt: MATCH
Original mismatch receipt: MISMATCH
Tampered receipt: MISMATCH
Signature tampered receipt: MISMATCH

PASS: all grade ledger checks passed
~~~

### Demo

Command:

~~~bash
npm run demo:grade
~~~

Confirmed demo flow:

1. Generate receipts from sample grade data
2. Verify a valid MATCH receipt
3. Verify an original MISMATCH receipt
4. Create a tampered receipt
5. Verify the tampered receipt as MISMATCH

## Current proof point

The prototype can detect when a receipt has been modified to hide a grading mismatch.

Detected tamper fail codes:

~~~text
FAIL_VERDICT_RESULT_TAMPERED
FAIL_VERDICT_FAIL_CODES_TAMPERED
FAIL_RECEIPT_DIGEST_MISMATCH
FAIL_TRANSPARENCY_LOG_RECEIPT_DIGEST_MISMATCH
FAIL_RECEIPT_SIGNATURE_INVALID
~~~

## What Novara proves

Novara does not prove that a grade is fair.

Novara does not prove that a teacher is wrong.

Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

## Current limitations

- UI is not complete yet.
- Transparency log is still mock.
- Independent verifier operator is still mock.
- Signatures are local demo signatures only.
- Dataset is synthetic sample data.
- This is not a legal compliance guarantee.
- This is not ISO/IEC 42001 certification.
- This is not EU AI Act conformity assessment.

## Next engineering step

Build the UI layer that shows:

- receipt list
- MATCH or MISMATCH result
- fail codes
- receipt digest
- tamper detection result
