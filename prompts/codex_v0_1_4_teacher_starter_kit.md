Task:
Add v0.1.4 Teacher Starter Kit to Novara Grade Ledger.

Context:
v0.1.3 is fixed at tag:
v0.1.3-human-review-note

Current progression:
v0.1.0 = grade recomputation
v0.1.1 = signed receipts + Policy of Record
v0.1.2 = deterministic auditor pack
v0.1.3 = Human Review Note sidecars

Goal:
Reduce teacher-side friction.

Theme:
A teacher can create one assignment's grade receipts in about 5 minutes using simple CSV files.

Core idea:
Teachers should not need to write JSON.
Students should not need to understand hashes.
Schools should not feel this replaces teacher judgment.

Build:
1. Add sample CSV inputs:
   - data/teacher-starter-kit/rubric.csv
   - data/teacher-starter-kit/scores.csv

2. Add a script that converts simple CSV into the existing GradeLedgerInput shape.

3. Add a Teacher Starter Kit command that generates:
   - grade receipts
   - human review notes
   - student-facing explanation text
   - a simple anonymized demo pack

4. Student explanation text should be deterministic template text, not LLM-generated.
Example:
"Your score is 85. Breakdown: content 34/40, structure 17/20, expression 16/20, submission 18/20. Calculation can be checked in the receipt. For calculation questions, check the receipt. For teacher judgment questions, ask the teacher."

5. Add appeal/check guidance:
   - calculation questions -> receipt
   - teacher judgment questions -> teacher
   - Novara does not replace teacher judgment

6. Simplify Human Review Note creation:
   - allow a short teacher memo
   - keep the existing v0.1.3 Human Review Note structure
   - do not modify issued Grade Ledger Receipts

7. Add package scripts:
   - teacher:starter-kit
   - test:teacher-starter-kit

Do not:
- add UI
- add DB integration
- add login
- use real student personal data
- use LLM-generated grading explanations
- claim legal compliance
- claim ISO certification
- claim EU AI Act conformity
- claim fairness guarantee
- claim teacher replacement

Keep passing:
npx tsc --noEmit --pretty false
npm run test:grade
npm run demo:grade
npm run report:grade
npm run pack:auditor:v0.1.2
npm run test:auditor-pack:v0.1.2
npm run generate:review-notes
npm run test:review-note

Add and pass:
npm run teacher:starter-kit
npm run test:teacher-starter-kit

First:
Read the repo and explain your implementation plan.
Do not edit files yet.
