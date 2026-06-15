Task:
Add v0.1.2 deterministic auditor pack support to Novara Grade Ledger.

Context:
v0.1.1 signed receipts are fixed at tag:
v0.1.1-signed-receipts

Known weakness:
Re-running npm run pack:auditor:v0.1.1 can produce a different ZIP SHA-256 because generated receipts, manifest timestamps, and ZIP metadata may change.

Goal:
Create a v0.1.2 deterministic auditor pack flow where the same committed inputs and fixed build timestamp produce the same ZIP SHA-256 across repeated runs.

Do not change:
- MATCH/MISMATCH semantics
- existing fail code names
- FAIL_RECEIPT_SIGNATURE_INVALID behavior
- receipt signature payload semantics
- Policy of Record meaning
- legal limitation language
- v0.1.1 package hash record

Do not claim:
- legal compliance
- ISO certification
- EU AI Act conformity
- fairness guarantee
- production PKI

Allowed files:
- shared/gradeLedgerEngine.ts, only if needed for deterministic timestamp support
- scripts/
- package.json
- README.md
- docs/grade-ledger/
- prompts/

Required:
1. Add deterministic timestamp support, preferably using NOVARA_FIXED_TIME_UTC.
2. When deterministic mode is used, generated receipts must use the fixed timestamp instead of current time.
3. Create a separate v0.1.2 auditor pack script. Do not overwrite the v0.1.1 script.
4. Normalize file modification times in the pack directory before zipping.
5. Use stable file ordering when creating the ZIP.
6. Use ZIP options that reduce metadata variance, such as stripping extra attributes where available.
7. Add a deterministic verification command that builds the v0.1.2 auditor pack twice and confirms both SHA-256 hashes match.
8. Add package scripts:
   - pack:auditor:v0.1.2
   - test:auditor-pack:v0.1.2
9. Add a v0.1.2 package hash record doc after deterministic generation works.
10. Keep these passing:
   npm run test:grade
   npm run demo:grade
   npm run report:grade
   npm run pack:auditor:v0.1.2
   npm run test:auditor-pack:v0.1.2

Important:
This is still a local prototype.
The Ed25519 key remains a fixed local demo key.
This is not production PKI.
The purpose of v0.1.2 is deterministic packaging, not real deployment security.

First:
Explain your implementation plan before editing files.
