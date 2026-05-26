# Novara Incident Card v0.2
# UnitedHealth / naviHealth-style AI Claims Review Case

Status: Draft

Purpose: Explain how Novara would preserve decision-level evidence for AI-driven claims review.

Important note: This is a mock evidence artifact inspired by public AI claims review disputes. It is not a factual receipt from UnitedHealth, naviHealth, or any real patient case.

## 1. Case

This incident card models a health insurance claims review scenario where an AI or algorithmic tool is alleged to have influenced a denial decision.

The core question is not only whether AI was used.

The stronger question is:

Can the organization prove, for a specific decision, which inputs, rules, timestamps, review steps, and verification checks were used?

## 2. Pain

In AI-driven claims disputes, legal teams, auditors, insurers, and regulators may ask:

- Was an AI or algorithmic tool used in this denial?
- What inputs were used?
- What rule or policy was active at the time?
- Was human review actually performed?
- Did the AI recommendation become the sole basis for denial?
- Can a third party reproduce the verification result?
- Has the receipt itself been altered since generation?

Without decision-level evidence, the organization may be forced to reconstruct the decision after the fact.

## 3. Missing Evidence

A normal internal log is often not enough.

The missing artifact is a decision-level receipt containing:

- decision_id
- input_digest
- policy_digest
- model_or_tool_digest
- human_review_attestation
- verifier_build_digest
- verifier_operator_signature
- transparency_log_inclusion
- MATCH or MISMATCH result

## 4. Decision Receipt Artifact

~~~json
{
  "receipt_type": "NOVARA_DECISION_RECEIPT_V0_2",
  "domain": "health_insurance_claim_review",
  "case_ref": "mock_unitedhealth_navihealth_style_case",
  "decision_id": "DR-2023-03-15-000184",
  "subject_ref": "PATIENT_HASH_mock_8f3a",
  "claim_ref": "CLAIM_HASH_mock_91bc",
  "decision_time_utc": "2023-03-15T14:22:31.000Z",
  "input_digest": "TD:INPUTS:mock_7a91",
  "input_summary": {
    "care_type": "post_acute_rehabilitation",
    "requested_days": "14",
    "plan_type": "medicare_advantage",
    "physician_recommendation_present": "true"
  },
  "policy_digest": "TD:POLICY:mock_v2_3_1",
  "model_or_tool_digest": "TD:TOOL:nh_predict_style_mock_v5",
  "human_review": {
    "review_required": "true",
    "review_attestation_digest": "TD:HUMAN_REVIEW:missing"
  },
  "checks": [
    {
      "check_id": "C-01",
      "name": "policy_version_was_active_at_decision_time",
      "result": "PASS"
    },
    {
      "check_id": "C-02",
      "name": "input_dataset_complete",
      "result": "PASS"
    },
    {
      "check_id": "C-03",
      "name": "physician_recommendation_attached",
      "result": "PASS"
    },
    {
      "check_id": "C-04",
      "name": "human_review_attestation_present",
      "result": "FAIL",
      "fail_code": "FAIL_HUMAN_REVIEW_ATTESTATION_MISSING"
    },
    {
      "check_id": "C-05",
      "name": "model_recommendation_not_sole_basis_for_denial",
      "result": "FAIL",
      "fail_code": "FAIL_SOLE_ALGO_BASIS_UNPROVEN"
    }
  ],
  "decision": {
    "raw_recommendation": "DENY",
    "final_verdict": "FAIL_POLICY",
    "reason_code": "D-04"
  }
}
~~~

## 5. Verifier Execution

~~~json
{
  "verifier_execution": {
    "verifier_operator": {
      "type": "independent_third_party",
      "operator_class": "university_research_lab_or_audit_reviewer",
      "operator_id_digest": "TD:OPERATOR_ID:mock_independent_operator_001",
      "conflict_of_interest_statement_digest": "TD:COI:mock_2026_001",
      "operator_signature": "SIG:mock_operator_signature"
    },
    "verifier_build_digest": "TD:VERIFIER_BUILD:novara_verifier_v0_2",
    "execution_time_utc": "2026-05-20T18:31:22.000Z",
    "input_receipt_digest": "TD:RECEIPT:mock_dr_2023_03_15_000184",
    "output": "MISMATCH",
    "output_digest": "TD:VERIFIER_OUTPUT:mock_result_001",
    "attestation_digest": "TD:VERIFIER_ATTESTATION:mock_attestation_001"
  }
}
~~~

## 6. Transparency Log Inclusion

~~~json
{
  "transparency_log_inclusion": {
    "log_id": "NOVARA_WITNESS_LOG_MOCK_01",
    "receipt_digest": "TD:RECEIPT:mock_dr_2023_03_15_000184",
    "sth_digest": "TD:STH:mock_sth_001",
    "inclusion_proof_digest": "TD:INCLUSION_PROOF:mock_001",
    "included_at_utc": "2026-05-20T18:32:10.000Z"
  }
}
~~~

## 7. Discovery Mapping

| Discovery question | Novara artifact |
|---|---|
| Was the AI tool used in this denial? | model_or_tool_digest + decision_receipt |
| What inputs were used? | input_digest + input_summary |
| What rule or policy was active? | policy_digest + policy_version_active_check |
| Was human review performed? | human_review_attestation_digest |
| Can a third party reproduce the verification result? | verifier_execution + operator_signature |
| Has the receipt itself been altered since generation? | transparency_log_inclusion + sth_digest + inclusion_proof |

## 8. Insurance Value

Novara does not prove that the denial was medically correct.

Novara proves whether the denial had verifiable procedural evidence at the time of decision.

For insurers, auditors, and legal teams, this changes AI risk from:

"Trust our internal logs"

to:

"Here is a third-party-verifiable receipt, signed verifier result, and tamper-evident log inclusion proof."

## 9. What Novara is NOT

Novara is not a conformity assessment body.

Novara is not an ISO/IEC 42001 certifier.

Novara is not a notified body under the EU AI Act.

Novara does not guarantee that an AI decision is legally correct, fair, ethical, or clinically accurate.

Novara does not replace legal advice, insurance underwriting, audit judgment, or regulatory approval.

Novara only verifies procedural evidence: whether a specific decision receipt matches the declared inputs, policy, checks, verifier build, timestamp, independent verifier execution, and transparency-log record.
