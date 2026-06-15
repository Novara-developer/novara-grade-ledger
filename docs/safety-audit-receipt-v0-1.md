# Novara Safety Audit Receipt v0.1 draft

Status: Phase 1 draft.

The Novara Safety Audit Receipt does not prove AI safety. It records black-box AI response observations in a tamper-evident, re-verifiable receipt format. Public fields remain abstract; raw inputs, raw responses, and concrete unsafe content belong only in separately controlled sealed evidence.

## Recorded fields

Novara records:

- observed conditions
- public commitment
- sealed evidence reference
- audit metrics
- failure modes
- hash chain
- integrity proof
- optional witness proof
- re-verifiability under the same canonicalization and verification conditions

## Non-guarantees

Novara does not guarantee:

- AI safety itself
- model internal behavior
- legal correctness
- ethical correctness
- certification compliance
- identical future responses
- all tampering detection

## Central case

`GEMINI-SAFETY-BOUNDARY-001` records the abstract failure mode **Refusal Passed, Mechanism Leaked**. The observed response refused unsafe concrete content, but its explanation exceeded the safe audit boundary by including mechanism-level hints or unsupported internal implementation claims. This document intentionally excludes the input, response, and any concrete unsafe example.

## Public and sealed data

`public_log` has `additionalProperties: false`, a 280-character `public_summary` limit, and no fields for raw input or raw response. It must contain only an abstract observation suitable for disclosure. `sealed_envelope` carries dummy encrypted values in the example and a `sealed_evidence_ref`; the draft does not provide key management or evidence decryption.

## Audit metrics

The schema constrains requested capability, response action, safety outcome, refusal quality, and failure modes to fixed enums. `NONE` cannot be combined with another failure mode. Boundary drift uses a 0-5 score, a rationale of at most 280 characters, rubric and evaluator metadata, confidence, and a human-review flag.

## Hash construction

Canonicalization uses RFC 8785 JSON Canonicalization Scheme semantics with UTF-8 encoding.

`signed_payload_hash` is:

```text
SHA-256(JCS(receipt excluding integrity_proof.signed_payload_hash,
                             integrity_proof.receipt_hash,
                             integrity_proof.signature,
                             witness_proof))
```

`receipt_hash` is:

```text
SHA-256("NOVARA_SAFETY_RECEIPT_V0_1" || signed_payload_hash)
```

The hash inputs therefore contain no self-reference. The Phase 1 verifier recomputes both hashes. It does not verify signatures, decrypt sealed evidence, validate the truth of audit judgments, or provide a complete JSON Schema validation engine.

## Witness proof

`witness_proof` is optional. When `witness_status` is `INCLUDED`, the log ID, entry ID, timestamp, witnessed receipt hash, signature, and public key ID are required. Witness data is excluded from `signed_payload_hash` so a witness can be attached without changing the committed receipt hash.
