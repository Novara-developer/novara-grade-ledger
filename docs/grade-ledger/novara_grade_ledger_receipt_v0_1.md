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

## 3. Grade Decision Receipt

~~~json
{
  "receipt_type": "NOVARA_GRADE_LEDGER_RECEIPT_V0_1",
  "domain": "education_grading",
  "decision_id": "GRADE-2026-SPRING-ITM101-STUDENT001",
  "course_ref": "COURSE_HASH_mock_itm101",
  "student_ref": "STUDENT_HASH_mock_001",
  "decision_time_utc": "2026-05-25T09:00:00.000Z",
  "course_rule_digest": "TD:COURSE_RULE:mock_rule_v1",
  "attendance_digest": "TD:ATTENDANCE:mock_attendance_001",
  "score_digest": "TD:SCORES:mock_scores_001",
  "final_grade_digest": "TD:FINAL_GRADE:mock_final_001",
  "grading_policy": {
    "attendance_weight": "10",
    "assignment_weight": "40",
    "midterm_weight": "20",
    "final_exam_weight": "30",
    "pass_threshold": "60"
  },
  "declared_inputs": {
    "attendance_score": "8",
    "assignment_score": "35",
    "midterm_score": "16",
    "final_exam_score": "22",
    "declared_total": "81",
    "declared_letter_grade": "A"
  },
  "computed_result": {
    "computed_total": "81",
    "computed_letter_grade": "A",
    "computed_pass_status": "PASS"
  },
  "checks": [
    {
      "check_id": "G-01",
      "name": "course_rule_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-02",
      "name": "attendance_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-03",
      "name": "score_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-04",
      "name": "declared_total_matches_computed_total",
      "result": "PASS"
    },
    {
      "check_id": "G-05",
      "name": "declared_letter_grade_matches_computed_letter_grade",
      "result": "PASS"
    }
  ],
  "verdict": {
    "result": "MATCH",
    "fail_code": "NONE"
  }
}
~~~

## 4. Mismatch Example

This is the same grading structure, but with a mismatch.

~~~json
{
  "receipt_type": "NOVARA_GRADE_LEDGER_RECEIPT_V0_1",
  "domain": "education_grading",
  "decision_id": "GRADE-2026-SPRING-ITM101-STUDENT002",
  "course_ref": "COURSE_HASH_mock_itm101",
  "student_ref": "STUDENT_HASH_mock_002",
  "decision_time_utc": "2026-05-25T09:05:00.000Z",
  "course_rule_digest": "TD:COURSE_RULE:mock_rule_v1",
  "attendance_digest": "TD:ATTENDANCE:mock_attendance_002",
  "score_digest": "TD:SCORES:mock_scores_002",
  "final_grade_digest": "TD:FINAL_GRADE:mock_final_002",
  "grading_policy": {
    "attendance_weight": "10",
    "assignment_weight": "40",
    "midterm_weight": "20",
    "final_exam_weight": "30",
    "pass_threshold": "60"
  },
  "declared_inputs": {
    "attendance_score": "8",
    "assignment_score": "30",
    "midterm_score": "14",
    "final_exam_score": "18",
    "declared_total": "75",
    "declared_letter_grade": "A"
  },
  "computed_result": {
    "computed_total": "70",
    "computed_letter_grade": "B",
    "computed_pass_status": "PASS"
  },
  "checks": [
    {
      "check_id": "G-01",
      "name": "course_rule_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-02",
      "name": "attendance_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-03",
      "name": "score_digest_present",
      "result": "PASS"
    },
    {
      "check_id": "G-04",
      "name": "declared_total_matches_computed_total",
      "result": "FAIL",
      "fail_code": "FAIL_TOTAL_MISMATCH"
    },
    {
      "check_id": "G-05",
      "name": "declared_letter_grade_matches_computed_letter_grade",
      "result": "FAIL",
      "fail_code": "FAIL_LETTER_GRADE_MISMATCH"
    }
  ],
  "verdict": {
    "result": "MISMATCH",
    "fail_code": "FAIL_GRADE_CALCULATION_MISMATCH"
  }
}
~~~

## 5. Verifier Output

~~~text
NOVARA GRADE LEDGER VERIFIER RESULT

Decision ID:
GRADE-2026-SPRING-ITM101-STUDENT002

Result:
MISMATCH

Fail codes:
FAIL_TOTAL_MISMATCH
FAIL_LETTER_GRADE_MISMATCH

Meaning:
The declared final grade does not match the grade produced by the declared course rule and score records.
~~~

## 6. Independent Verifier Execution

~~~json
{
  "verifier_execution": {
    "verifier_operator": {
      "type": "independent_third_party",
      "operator_class": "university_research_lab_or_course_audit_reviewer",
      "operator_id_digest": "TD:OPERATOR_ID:mock_education_reviewer_001",
      "operator_signature": "SIG:mock_operator_signature"
    },
    "verifier_build_digest": "TD:VERIFIER_BUILD:novara_grade_verifier_v0_1",
    "execution_time_utc": "2026-05-25T10:00:00.000Z",
    "input_receipt_digest": "TD:RECEIPT:mock_grade_receipt_002",
    "output": "MISMATCH",
    "output_digest": "TD:VERIFIER_OUTPUT:mock_grade_result_002"
  }
}
~~~

## 7. Transparency Log Inclusion

~~~json
{
  "transparency_log_inclusion": {
    "log_id": "NOVARA_GRADE_LEDGER_LOG_MOCK_01",
    "receipt_digest": "TD:RECEIPT:mock_grade_receipt_002",
    "sth_digest": "TD:STH:mock_grade_sth_001",
    "inclusion_proof_digest": "TD:INCLUSION_PROOF:mock_grade_001",
    "included_at_utc": "2026-05-25T10:01:00.000Z"
  }
}
~~~

## 8. Education Value

For students:

Novara helps explain why a grade was produced.

For teachers:

Novara reduces disputes by showing the declared rules and calculation path.

For schools:

Novara creates a procedural evidence layer for grading transparency.

For external reviewers:

Novara provides a receipt and verifier output instead of screenshots, emails, or manual reconstruction.

## 9. What Novara Does Not Claim

Novara does not say the teacher is wrong.

Novara does not say the student deserves a different grade.

Novara does not judge whether the grading policy is fair.

Novara only checks whether the declared final grade matches the declared rules and evidence records.
