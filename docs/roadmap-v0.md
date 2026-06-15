# Roadmap v0 — Evidence pack & explanations DoD

This document captures the Definition of Done (DoD) for the initial evidence-pack + explanation work (v0). It codifies the project-level invariants so the implementation is unambiguous.

v0 Done when:

1. explanations are generated only through `shared.makeExplanation()` (server and client) — there must be no duplicate, ad-hoc explanation factories.
2. `compare:gradeengine` passes (server/client recompute outputs are equivalent for demo inputs).
3. evidence-pack export includes `manifest.json` with `canonical_files` and `derived_files`, and the pack contains those files.
4. `versions.json` includes these required keys: `evidence_pack_version`, `grade_engine_version`, `exported_at`, `app_commit`.
5. `scripts/verify-evidence-pack.ts` returns the standard exit codes:
   - `0` = MATCH
   - `1` = MISMATCH
   - `2` = ERROR
6. README (or docs) includes reproduction commands for export + verify so a third party can follow the flow.

Notes

- `makeExplanation()` validates required facts keys and performs basic semantic invariant checks (e.g. ratio in [0,1], beforeCount >= afterCount). It also returns an `impact_numeric_estimate` and `impact_confidence` to make clear the value is an estimate unless proven exact.
- `diff.json` is the canonical file for diffs; `explanation.json` is derived and should be generated from `diff.json` or be considered a convenience file.

Next steps after v0

- Promote `validateFactsForCode` invariants to Zod schemas for stricter validation if desired.
- Expand `scripts/verify-evidence-pack.ts` to v0.1: re-run recomputation from canonical files and compare with `diff.json` (becoming a true verifier). This will be gated behind the manifest / versions stability.

If anything in the DoD is unclear or you want stronger checks before we proceed to v0.1, tell me which point to tighten and I'll apply the change.
