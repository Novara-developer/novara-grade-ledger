# Novara Regulatory Bridge v0.1

Status: Draft

Purpose: Explain where Novara fits between AI regulation, AI management standards, AI system logging standards, and decision-level evidence.

Important note: This document is not legal advice. It is a technical positioning document for Novara Grade Ledger and Novara Evidence OS.

## 1. Core Position

Regulation defines the obligation.

Novara produces the evidence.

Novara is a decision-level evidence layer for AI governance. It turns AI decisions into receipts, allows independent verifier operators to reproduce MATCH or MISMATCH results, and anchors those results in tamper-evident logs.

Novara does not replace the EU AI Act, ISO/IEC 42001, ISO/IEC 24970, NIST AI RMF, legal advice, audit judgment, insurance underwriting, or regulatory approval.

## 2. Timeline Model

Novara separates two timelines:

1. Current law
2. Planning baseline

Current law means obligations that are already in force or formally adopted.

Planning baseline means regulatory or standardization developments that are not yet fully final, but are important enough for engineering preparation.

This distinction prevents Novara from claiming that a future deadline, draft standard, or provisional political agreement is already final law.

## 3. Article 12 Gap

EU AI Act Article 12 requires high-risk AI systems to have automatic event logging capabilities across the system lifecycle.

The regulation defines the logging obligation and its purpose, but it does not provide a complete decision-level receipt format, independent verifier execution model, or transparency-log protocol.

Novara focuses on that implementation gap.

Novara maps Article 12-style logging into:

- Decision Receipt
- input_digest
- policy_digest
- model_or_tool_digest
- verifier_build_digest
- independent verifier execution
- MATCH or MISMATCH result
- transparency log inclusion
- tamper-evident proof

## 4. ISO/IEC 24970 Alignment

ISO/IEC FDIS 24970 is an under-development AI system logging standard.

Novara treats ISO/IEC 24970 as a moving reference baseline, not as a final certification target.

Novara's Decision Receipt schema is designed to align with the direction of AI system logging standardization, but Novara does not claim formal conformity or certification at this stage.

JSON example:

{
  "standard_alignment": {
    "iso_iec_24970_status": "FDIS_reference_baseline",
    "alignment_claim": "designed_to_align_not_certified",
    "review_cadence": "quarterly",
    "last_reviewed_at": "2026-05-20T00:00:00.000Z",
    "next_review_due": "2026-08-20T00:00:00.000Z",
    "review_owner": "Novara standards alignment maintainer",
    "alignment_status": "active_tracking",
    "non_conformity_risk": "schema_may_require_update_after_final_publication",
    "update_rule": "If ISO/IEC 24970 final text materially changes logging concepts, Novara Receipt schema must publish an alignment delta before claiming continued alignment."
  }
}

## 5. ISO/IEC 42001 Mapping

ISO/IEC 42001 is an AI management system standard.

It focuses on how an organization governs, manages, monitors, and improves AI systems.

Novara does not certify ISO/IEC 42001 compliance.

Novara provides evidence artifacts that may support an AI management system:

| ISO/IEC 42001 need | Novara artifact |
|---|---|
| AI system accountability | Decision Receipt |
| Event logging | transparency_log_inclusion |
| Human oversight evidence | human_review_attestation |
| Policy traceability | policy_digest |
| Audit preparation | Evidence Bundle |
| Continuous monitoring | verifier outputs and fail codes |
| Change control | policy version and schema version records |

## 6. NIST AI RMF Mapping

NIST AI RMF organizes AI risk management around Govern, Map, Measure, and Manage.

Novara maps to these functions as follows:

| NIST AI RMF function | Novara connection |
|---|---|
| Govern | Receipt issuance process and operator roles |
| Map | Evidence Bundle and context metadata |
| Measure | Verifier MATCH or MISMATCH result |
| Manage | fail codes, escalation paths, and remediation records |

Novara does not replace NIST AI RMF.

Novara turns parts of AI risk management into machine-checkable evidence artifacts.

## 7. Independent Verifier Model

A receipt created by the same company that made the AI decision is not enough.

For insurance, audit, legal, or dispute use, the verification result should be executed and signed by an independent verifier operator.

Verifier operator tiers:

| Tier | Operator | Strength |
|---|---|---|
| Tier 0 | Company self-verification | Weak |
| Tier 1 | Novara hosted verifier | Medium |
| Tier 2 | University lab, audit reviewer, insurance verifier, or third-party evaluator | Strong |
| Tier 3 | Multiple independent verifier operators with quorum | Strongest |

Minimum independent verifier artifact:

{
  "verifier_operator": {
    "type": "independent_third_party",
    "operator_class": "university_research_lab_or_audit_reviewer",
    "operator_id_digest": "TD:OPERATOR_ID:example",
    "conflict_of_interest_statement_digest": "TD:COI:example",
    "operator_signature": "SIG:example"
  }
}

## 8. Incident Card Connection

Novara Incident Cards translate real AI governance failures into concrete evidence questions.

Each Incident Card should contain:

- case
- pain
- missing evidence
- decision_receipt_artifact
- verifier_execution
- independent_operator
- discovery_mapping
- insurance_value

The purpose is to move Novara from abstract governance language to concrete evidence artifacts.

## 9. What Novara is NOT

Novara is not a conformity assessment body.

Novara is not an ISO/IEC 42001 certifier.

Novara is not a notified body under the EU AI Act.

Novara does not guarantee that an AI decision is legally correct, fair, ethical, medically accurate, or commercially appropriate.

Novara does not replace legal advice, insurance underwriting, audit judgment, regulatory approval, or human accountability.

Novara only verifies procedural evidence: whether a specific decision receipt matches the declared inputs, policy, checks, verifier build, timestamp, independent verifier execution, and transparency-log record.

## 10. One Sentence Summary

Novara does not claim that an AI decision is correct.

Novara proves whether a specific AI decision had verifiable procedural evidence at the time it was made.
