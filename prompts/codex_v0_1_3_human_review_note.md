Task:
Add v0.1.3 Human Review Note support to Novara Grade Ledger.

Context:
v0.1.2 is fixed at tag:
v0.1.2-deterministic-auditor-pack

Current achievement:
v0.1.2 provides deterministic auditor pack generation with stable two-build SHA-256:
2f0b13ac6919fadc6524f97b18c5a733ad518fafd09de3ac56bc1c00fecbd563

Goal:
Add a small, verifiable human review layer for education grade transparency.

Core idea:
Do not modify an existing Grade Ledger Receipt after it is issued.
Instead, create a separate Human Review Note object linked to the original receipt by receipt digest.

This lets a teacher, reviewer, or school-side human reviewer record:
- whether human review is required
- why review is required
- what was reviewed
- whether the grade remains unchanged, changed, or escalated
- a short non-sensitive explanation

Do not change:
- MATCH/MISMATCH semantics
- existing v0.1.1/v0.1.2 receipt signature semantics
- existing fail code names
- v0.1.1 package scripts or hash records
- v0.1.2 package scripts or hash records
- legal limitation language

Do not claim:
- legal compliance
- ISO certification
- EU AI Act conformity
- fairness guarantee
- production PKI
- that the tool replaces teacher judgment
- that the tool automatically decides grades

Required design:
1. Add a Human Review Note schema/type, preferably in shared/gradeLedgerEngine.ts or a new shared module.
2. The review note must link to:
   - decision_id
   - linked_receipt_digest
   - student_ref
   - course_ref
3. The review note should contain:
   - schema_version: "0.1.3"
   - review_note_type: "NOVARA_GRADE_HUMAN_REVIEW_NOTE_V0_1_3"
   - review_status, such as:
     - "NOT_REQUIRED"
     - "REVIEW_REQUIRED"
     - "REVIEWED_NO_CHANGE"
     - "REVIEWED_CHANGED"
     - "ESCALATED"
   - reviewer_role, such as:
     - "teacher_mock"
     - "department_mock"
     - "auditor_mock"
   - reason_codes, such as:
     - "CALCULATION_MISMATCH"
     - "LETTER_GRADE_MISMATCH"
     - "STUDENT_QUESTION"
     - "POLICY_EXCEPTION"
     - "HUMAN_JUDGMENT_REQUIRED"
   - review_summary
   - created_at_utc
   - review_note_digest
4. Use NOVARA_FIXED_TIME_UTC when present so v0.1.3 can remain deterministic.
5. Add a generator script for sample review notes:
   - for STUDENT001, generate NOT_REQUIRED
   - for STUDENT002, generate REVIEW_REQUIRED
6. Add a verifier for review notes.
7. Add fail codes for review note verification:
   - FAIL_REVIEW_NOTE_DIGEST_MISMATCH
   - FAIL_REVIEW_NOTE_RECEIPT_DIGEST_MISMATCH
   - FAIL_REVIEW_NOTE_DECISION_ID_MISMATCH
8. Add a tamper test:
   - modify the review_status or review_summary without updating review_note_digest
   - verifier must return MISMATCH with FAIL_REVIEW_NOTE_DIGEST_MISMATCH
9. Add package scripts:
   - generate:review-notes
   - verify:review-note
   - test:review-note
10. Update report output if simple and safe:
   - show whether human review is required for each sample receipt
11. Add docs:
   - docs/grade-ledger/human_review_note_v0_1_3.md
   - explain that this is a research prototype
   - explain that human review notes support teacher/student explanation workflows
   - explain that this does not replace teacher judgment

Keep passing:
npx tsc --noEmit --pretty false
npm run test:grade
npm run demo:grade
npm run report:grade
npm run pack:auditor:v0.1.2
npm run test:auditor-pack:v0.1.2

Add and pass:
npm run generate:review-notes
npm run test:review-note

Important:
Keep v0.1.3 narrow.
Do not build a full UI.
Do not add DB integration.
Do not add real student personal data.
Use only synthetic sample data.
Do not modify production-like claims.

First:
Explain your implementation plan before editing files.
