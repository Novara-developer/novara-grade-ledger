# Novara Grade Ledger v0.1 Release Note

Status: Working local prototype

Date: 2026-05-26

## What is working

Novara Grade Ledger v0.1 can:

- read sample course rules, scores, and declared final grades
- recompute final grades
- detect MATCH and MISMATCH
- generate Decision Receipt JSON files
- verify an existing receipt
- detect tampered receipt records
- verify a local demo issuer signature
- run automated tests
- generate a browser-based dashboard report

## Confirmed commands

~~~bash
npm run test:grade
npm run demo:grade
npm run report:grade
~~~

## Confirmed result

The prototype successfully detects:

- a valid MATCH grade receipt
- an original MISMATCH grade receipt
- a tampered receipt that tries to hide the mismatch

## Receipt schema

The v0.1 generated receipt uses:

- `declared_result`
- `computed_result`
- `verdict.result`
- `verdict.fail_codes`
- `verifier_execution`
- `transparency_log_inclusion`
- `course_rule_digest`
- `score_digest`
- `final_grade_digest`
- receipt digest fields
- `schema_version`
- `issuer`
- `policy_of_record`
- `por_digest`
- `receipt_signature`

The v0.1 generated receipt does not use the older example fields `grading_policy`, `declared_inputs`, or top-level `attendance_digest`.

Current `schema_version` is `0.1.1`, while `receipt_type` remains `NOVARA_GRADE_LEDGER_RECEIPT_V0_1`. `policy_of_record` means Policy of Record in Novara and records the course rule and verifier build used for the receipt. The local demo issuer signature signs the receipt core fields, `schema_version`, `issuer`, `policy_of_record`, and `por_digest`; it excludes `receipt_signature`, `verifier_execution`, and `transparency_log_inclusion`.

## Current demo output

The dashboard shows:

- total receipts
- MATCH count
- MISMATCH count
- tamper detected count
- declared grade
- computed grade
- fail codes
- receipt digest
- verifier output
- transparency log reference
- local demo issuer signature metadata
- Policy of Record digest

## Core claim

Novara does not prove that a grade is fair.

Novara does not prove that a teacher is wrong.

Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

## Current limitations

- transparency log is still mock
- verifier operator is still mock
- signatures are local demo signatures only
- sample data is synthetic
- UI is a generated static HTML report
- this is not a legal compliance guarantee
- this is not ISO/IEC 42001 certification
- this is not EU AI Act conformity assessment

## Next step

Build the product UI around the same engine.

The next UI should allow a user to:

- upload or select grade data
- run verification
- view MATCH or MISMATCH
- inspect fail codes
- open receipt JSON
- see tamper detection status
