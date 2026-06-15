# Novara Grade Ledger Receipt v0.1

Status: Draft

Purpose: Show how Novara Grade Ledger represents a grading decision as verifiable procedural evidence.

Important note: This is a mock education receipt. It does not contain real student data.

## 1. Core Question

A final grade is not only a number.

A final grade is a decision produced from:

- course rules
- attendance records
- assignment scores
- exam scores
- grading weights
- policy exceptions
- final grade calculation

Novara Grade Ledger asks:

Can a third party verify whether the final grade followed the declared course rules?

## 2. What Novara Does

Novara does not prove that a teacher is fair.

Novara does not prove that the course rule is good.

Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

## 3. Actual v0.1 Receipt Shape

The current implementation in `shared/gradeLedgerEngine.ts` emits one receipt per student final-grade record.

The v0.1 receipt includes:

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

Current `schema_version` is `0.1.1`, while `receipt_type` remains `NOVARA_GRADE_LEDGER_RECEIPT_V0_1`.

`policy_of_record` means Policy of Record in Novara. It records which course rule and verifier build are being used. `por_digest` is the digest of that Policy of Record.

The local demo issuer signature signs only the receipt core fields, `schema_version`, `issuer`, `policy_of_record`, and `por_digest`. It excludes `receipt_signature`, `verifier_execution`, and `transparency_log_inclusion`.

The current v0.1 receipt does not include `grading_policy`, `declared_inputs`, or `attendance_digest` as top-level receipt fields.

`final_grade_digest` is a digest of the declared final-grade record. It is one receipt field, not the primary explanation of the receipt. The verifier result is represented by `verdict.result`, `verdict.fail_codes`, `verifier_execution`, and the receipt digest fields.

## 4. MATCH Receipt Example

~~~json
{
  "receipt_type": "NOVARA_GRADE_LEDGER_RECEIPT_V0_1",
  "schema_version": "0.1.1",
  "domain": "education_grading",
  "decision_id": "GRADE-ITM101-STUDENT001",
  "course_ref": "TD:COURSE:mock_course_ref",
  "student_ref": "TD:STUDENT:mock_student_ref",
  "decision_time_utc": "2026-05-26T00:00:00.000Z",
  "course_rule_digest": "TD:COURSE_RULE:mock_course_rule_digest",
  "score_digest": "TD:SCORES:mock_score_digest",
  "final_grade_digest": "TD:FINAL_GRADE:mock_final_grade_digest",
  "computed_result": {
    "computed_total": "81.00",
    "computed_letter_grade": "A",
    "computed_pass_status": "PASS"
  },
  "declared_result": {
    "declared_total": "81.00",
    "declared_letter_grade": "A",
    "declared_pass_status": "PASS"
  },
  "checks": [
    {
      "check_id": "G-01",
      "name": "course_rule_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-02",
      "name": "score_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-00",
      "name": "component_weights_sum_to_100",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-attendance",
      "name": "component_score_present_attendance",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-assignments",
      "name": "component_score_present_assignments",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-midterm",
      "name": "component_score_present_midterm",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-final",
      "name": "component_score_present_final",
      "result": "PASS"
    },
    {
      "check_id": "G-90",
      "name": "declared_total_matches_computed_total",
      "result": "PASS"
    },
    {
      "check_id": "G-91",
      "name": "declared_letter_grade_matches_computed_letter_grade",
      "result": "PASS"
    },
    {
      "check_id": "G-92",
      "name": "declared_pass_status_matches_computed_pass_status",
      "result": "PASS"
    }
  ],
  "verdict": {
    "result": "MATCH",
    "fail_codes": []
  },
  "verifier_execution": {
    "verifier_operator": {
      "type": "independent_third_party_mock",
      "operator_class": "course_audit_reviewer_mock",
      "operator_id_digest": "TD:OPERATOR_ID:mock_operator_id_digest",
      "operator_signature": "SIG:mock_operator_signature"
    },
    "verifier_build_digest": "TD:VERIFIER_BUILD:mock_verifier_build_digest",
    "execution_time_utc": "2026-05-26T00:00:01.000Z",
    "input_receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "output": "MATCH",
    "output_digest": "TD:VERIFIER_OUTPUT:mock_verifier_output_digest"
  },
  "transparency_log_inclusion": {
    "log_id": "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
    "receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "sth_digest": "TD:STH:mock_sth_digest",
    "inclusion_proof_digest": "TD:INCLUSION_PROOF:mock_inclusion_proof_digest",
    "included_at_utc": "2026-05-26T00:00:02.000Z"
  }
}
~~~

## 5. MISMATCH Receipt Example

This is the same grading structure, but with a mismatch.

~~~json
{
  "receipt_type": "NOVARA_GRADE_LEDGER_RECEIPT_V0_1",
  "domain": "education_grading",
  "decision_id": "GRADE-ITM101-STUDENT002",
  "course_ref": "TD:COURSE:mock_course_ref",
  "student_ref": "TD:STUDENT:mock_student_ref",
  "decision_time_utc": "2026-05-26T00:05:00.000Z",
  "course_rule_digest": "TD:COURSE_RULE:mock_course_rule_digest",
  "score_digest": "TD:SCORES:mock_score_digest",
  "final_grade_digest": "TD:FINAL_GRADE:mock_final_grade_digest",
  "computed_result": {
    "computed_total": "70.00",
    "computed_letter_grade": "B",
    "computed_pass_status": "PASS"
  },
  "declared_result": {
    "declared_total": "75.00",
    "declared_letter_grade": "A",
    "declared_pass_status": "PASS"
  },
  "checks": [
    {
      "check_id": "G-01",
      "name": "course_rule_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-02",
      "name": "score_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-00",
      "name": "component_weights_sum_to_100",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-attendance",
      "name": "component_score_present_attendance",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-assignments",
      "name": "component_score_present_assignments",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-midterm",
      "name": "component_score_present_midterm",
      "result": "PASS"
    },
    {
      "check_id": "G-SCORE-final",
      "name": "component_score_present_final",
      "result": "PASS"
    },
    {
      "check_id": "G-90",
      "name": "declared_total_matches_computed_total",
      "result": "FAIL",
      "fail_code": "FAIL_TOTAL_MISMATCH"
    },
    {
      "check_id": "G-91",
      "name": "declared_letter_grade_matches_computed_letter_grade",
      "result": "FAIL",
      "fail_code": "FAIL_LETTER_GRADE_MISMATCH"
    },
    {
      "check_id": "G-92",
      "name": "declared_pass_status_matches_computed_pass_status",
      "result": "PASS"
    }
  ],
  "verdict": {
    "result": "MISMATCH",
    "fail_codes": [
      "FAIL_TOTAL_MISMATCH",
      "FAIL_LETTER_GRADE_MISMATCH"
    ]
  },
  "verifier_execution": {
    "verifier_operator": {
      "type": "independent_third_party_mock",
      "operator_class": "course_audit_reviewer_mock",
      "operator_id_digest": "TD:OPERATOR_ID:mock_operator_id_digest",
      "operator_signature": "SIG:mock_operator_signature"
    },
    "verifier_build_digest": "TD:VERIFIER_BUILD:mock_verifier_build_digest",
    "execution_time_utc": "2026-05-26T00:05:01.000Z",
    "input_receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "output": "MISMATCH",
    "output_digest": "TD:VERIFIER_OUTPUT:mock_verifier_output_digest"
  },
  "transparency_log_inclusion": {
    "log_id": "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
    "receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "sth_digest": "TD:STH:mock_sth_digest",
    "inclusion_proof_digest": "TD:INCLUSION_PROOF:mock_inclusion_proof_digest",
    "included_at_utc": "2026-05-26T00:05:02.000Z"
  }
}
~~~

## 6. Verifier Output

~~~text
NOVARA GRADE LEDGER VERIFIER RESULT

Decision ID:
GRADE-ITM101-STUDENT002

Result:
MISMATCH

Fail codes:
FAIL_TOTAL_MISMATCH
FAIL_LETTER_GRADE_MISMATCH

Meaning:
The declared final grade does not match the grade produced by the declared course rule and score records.
~~~

## 7. Independent Verifier Execution

~~~json
{
  "verifier_execution": {
    "verifier_operator": {
      "type": "independent_third_party_mock",
      "operator_class": "course_audit_reviewer_mock",
      "operator_id_digest": "TD:OPERATOR_ID:mock_operator_id_digest",
      "operator_signature": "SIG:mock_operator_signature"
    },
    "verifier_build_digest": "TD:VERIFIER_BUILD:mock_verifier_build_digest",
    "execution_time_utc": "2026-05-26T00:05:01.000Z",
    "input_receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "output": "MISMATCH",
    "output_digest": "TD:VERIFIER_OUTPUT:mock_verifier_output_digest"
  }
}
~~~

## 8. Transparency Log Inclusion

~~~json
{
  "transparency_log_inclusion": {
    "log_id": "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
    "receipt_digest": "TD:RECEIPT:mock_receipt_digest",
    "sth_digest": "TD:STH:mock_sth_digest",
    "inclusion_proof_digest": "TD:INCLUSION_PROOF:mock_inclusion_proof_digest",
    "included_at_utc": "2026-05-26T00:05:02.000Z"
  }
}
~~~

## 9. Receipt Digest Checks

The verifier recomputes the receipt digest from the receipt core fields and compares it with:

- `verifier_execution.input_receipt_digest`
- `transparency_log_inclusion.receipt_digest`

If either stored digest no longer matches the recomputed receipt core, the verifier returns `MISMATCH` and emits the corresponding tamper fail code.

The verifier also checks the local demo issuer signature. If a signed field changes without updating the signature, verification returns `MISMATCH` and emits `FAIL_RECEIPT_SIGNATURE_INVALID`.

## 10. Education Value

For students:

Novara helps explain why a grade was produced.

For teachers:

Novara reduces disputes by showing the declared rules and calculation path.

For schools:

Novara creates a procedural evidence layer for grading transparency.

For external reviewers:

Novara provides a receipt and verifier output instead of screenshots, emails, or manual reconstruction.

## 11. What Novara Does Not Claim

Novara does not say the teacher is wrong.

Novara does not say the student deserves a different grade.

Novara does not judge whether the grading policy is fair.

Novara does not prove legal compliance.

Novara does not certify ISO/IEC 42001.

Novara does not claim EU AI Act conformity.

Novara only checks whether the declared final grade matches the declared rules and evidence records.
