# Novara Grade Ledger Docs

This folder contains the evidence and positioning documents for Novara Grade Ledger.

Novara Grade Ledger is the first education-focused prototype of Novara Evidence OS.

Core idea:

Novara does not claim that an AI decision is correct.

Novara proves whether a specific decision had verifiable procedural evidence at the time it was made.

## Key Documents

### 1. Incident Card v0.2

Path:

docs/incident-cards/novara_incident_card_v0_2_unitedhealth_navihealth.md

Purpose:

Shows how Novara would preserve decision-level evidence for an AI-driven claims review dispute.

This document demonstrates:

- Decision Receipt
- independent verifier execution
- transparency log inclusion
- discovery mapping
- insurance and audit value
- what Novara is not

### 2. Regulatory Bridge v0.1

Path:

docs/regulatory-bridge/novara_regulatory_bridge_v0_1.md

Purpose:

Explains where Novara fits between AI regulation, AI management standards, AI system logging standards, and decision-level evidence.

This document covers:

- EU AI Act Article 12-style logging gap
- ISO/IEC 24970 alignment
- ISO/IEC 42001 mapping
- NIST AI RMF mapping
- independent verifier model
- what Novara is not

## Current Status

Novara Grade Ledger currently has three education-focused grade-ledger artifacts, plus the broader evidence-positioning documents:

1. Grade Ledger Receipt v0.1
2. Working Prototype Status v0.1
3. Release Note v0.1
4. Incident Card v0.2
5. Regulatory Bridge v0.1

These documents describe the working local prototype and the current v0.1 receipt schema used by `shared/gradeLedgerEngine.ts`.

## Current Grade Ledger Receipt Fields

The current generated receipt uses:

- course_rule_digest
- score_digest
- final_grade_digest
- declared_result
- computed_result
- checks
- verdict.result
- verdict.fail_codes
- verifier_execution
- transparency log inclusion
- receipt digest fields

The current receipt does not use `grading_policy`, `declared_inputs`, or top-level `attendance_digest` fields.

## Current Claim Boundary

Novara does not prove fairness.

Novara does not prove legal compliance.

Novara does not certify ISO/IEC 42001.

Novara does not claim EU AI Act conformity.

Novara verifies procedural evidence for a specific grade decision.
