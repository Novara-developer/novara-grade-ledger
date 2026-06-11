# Novara Grade Ledger Human Review Note v0.1.3

Status: Draft research prototype

Purpose: Add a small human review layer beside an issued Novara Grade Ledger Receipt.

## 1. Design Rule

A Human Review Note does not modify an issued Grade Ledger Receipt.

The note is a separate sidecar JSON artifact linked to the original receipt by `linked_receipt_digest`. The existing Grade Ledger Receipt can remain `schema_version` `0.1.1`; `schema_version` `0.1.3` applies only to the Human Review Note object.

## 2. What The Note Records

The note lets a teacher, department reviewer, or mock auditor record:

- whether human review is required
- why review is required
- which receipt decision was reviewed
- whether the grade remains unchanged, changed, or escalated
- a short non-sensitive explanation

The note uses synthetic references such as `student_ref` and `course_ref`. It does not require real student personal data.

## 3. Current Shape

The v0.1.3 Human Review Note includes:

- `schema_version`
- `review_note_type`
- `decision_id`
- `linked_receipt_digest`
- `student_ref`
- `course_ref`
- `review_status`
- `reviewer_role`
- `reason_codes`
- `review_summary`
- `created_at_utc`
- `review_note_digest`

`review_note_digest` is computed over the review note payload with `review_note_digest` itself excluded.

## 4. Verification

The verifier checks that:

- `linked_receipt_digest` equals the linked receipt digest
- `decision_id` matches the linked receipt
- `student_ref` matches the linked receipt
- `course_ref` matches the linked receipt
- `review_note_digest` matches the recomputed review-note digest

The review note verifier can return:

- `FAIL_REVIEW_NOTE_DIGEST_MISMATCH`
- `FAIL_REVIEW_NOTE_RECEIPT_DIGEST_MISMATCH`
- `FAIL_REVIEW_NOTE_DECISION_ID_MISMATCH`
- `FAIL_REVIEW_NOTE_STUDENT_REF_MISMATCH`
- `FAIL_REVIEW_NOTE_COURSE_REF_MISMATCH`

## 5. Determinism

When `NOVARA_FIXED_TIME_UTC` is set, review-note generation uses that fixed timestamp. This keeps sample review notes deterministic for auditor-pack style verification.

## 6. Scope Limits

This is a research prototype for grade transparency workflows.

Human Review Notes support teacher and student explanation workflows by linking a human-readable review record to a verifiable grade receipt. They do not replace teacher judgment, automatically decide grades, or guarantee fairness.

This document does not claim legal compliance, ISO certification, EU AI Act conformity, production PKI, or production deployment readiness.
