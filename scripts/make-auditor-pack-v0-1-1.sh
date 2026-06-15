#!/usr/bin/env bash
set -e

VERSION="v0.1.1-signed-receipts"
PACK_NAME="novara-grade-ledger-${VERSION}"
PACK_DIR="out/auditor-pack/${PACK_NAME}"
ZIP_PATH="out/auditor-pack/${PACK_NAME}-auditor-pack.zip"

rm -rf "$PACK_DIR"
rm -f "$ZIP_PATH"

mkdir -p "$PACK_DIR"

npm run test:grade
npm run demo:grade
npm run report:grade

cp README.md "$PACK_DIR/README.md"
cp package.json "$PACK_DIR/package.json"

mkdir -p "$PACK_DIR/docs"
cp -R docs "$PACK_DIR/"

mkdir -p "$PACK_DIR/prompts"
cp prompts/codex_v0_1_1_signed_receipts.md "$PACK_DIR/prompts/codex_v0_1_1_signed_receipts.md"

mkdir -p "$PACK_DIR/data"
cp data/sample-grade-ledger.json "$PACK_DIR/data/sample-grade-ledger.json"

mkdir -p "$PACK_DIR/receipts"
cp out/grade-ledger/GRADE-ITM101-STUDENT001.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT001.json"
cp out/grade-ledger/GRADE-ITM101-STUDENT002.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT002.json"
cp out/grade-ledger/GRADE-ITM101-STUDENT002-TAMPERED.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT002-TAMPERED.json"

mkdir -p "$PACK_DIR/report"
cp out/grade-ledger/report.html "$PACK_DIR/report/report.html"

cat > "$PACK_DIR/MANIFEST.txt" <<MANIFEST
Novara Grade Ledger v0.1.1 Signed Receipts Auditor Pack

Status:
Working local prototype

Git tag:
v0.1.1-signed-receipts

Generated at:
$(date -u +"%Y-%m-%dT%H:%M:%SZ")

Confirmed commands:
npm run test:grade
npm run demo:grade
npm run report:grade

Included:
README.md
package.json
docs/
prompts/
data/sample-grade-ledger.json
receipts/
report/report.html

Confirmed capabilities:
- generate grade decision receipts
- recompute declared grades
- detect MATCH
- detect MISMATCH
- detect tampered receipts
- detect invalid local demo issuer signatures
- bind receipts to a minimal Policy of Record
- generate browser report

v0.1.1 fields:
schema_version
issuer
policy_of_record
por_digest
receipt_signature

New fail code:
FAIL_RECEIPT_SIGNATURE_INVALID

Core claim:
Novara does not prove that a grade is fair.
Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

Current limitations:
Transparency log is mock.
Verifier operator is mock.
The Ed25519 signing key is a fixed local demo key.
This is not production PKI.
Dataset is synthetic.
This is not legal compliance certification.
This is not ISO certification.
This is not EU AI Act conformity assessment.
MANIFEST

cd out/auditor-pack
zip -r "${PACK_NAME}-auditor-pack.zip" "$PACK_NAME" >/dev/null

cd ../..

shasum -a 256 "$ZIP_PATH" | tee "${ZIP_PATH}.sha256"

cat > "out/auditor-pack/${PACK_NAME}-release-attestation.txt" <<MANIFEST
Novara Grade Ledger v0.1.1 Release Attestation

Status:
Working local prototype

Git tag:
v0.1.1-signed-receipts

Generated package:
${ZIP_PATH}

SHA-256:
$(cut -d ' ' -f 1 "${ZIP_PATH}.sha256")

Confirmed capabilities:
- generate grade decision receipts
- recompute declared grades
- detect MATCH
- detect MISMATCH
- detect tampered receipts
- detect invalid local demo issuer signatures
- bind receipts to a minimal Policy of Record
- generate browser report
- produce auditor pack

Confirmed commands:
npm run test:grade
npm run demo:grade
npm run report:grade

Important limitation:
This prototype uses mock transparency logs, mock verifier operators, a fixed local demo Ed25519 signing key, and synthetic sample data.
It is not production PKI.
It is not a legal compliance guarantee, ISO certification, or EU AI Act conformity assessment.

Core claim:
Novara does not prove that a grade is fair.
Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.
MANIFEST

echo "NOVARA v0.1.1 AUDITOR PACK CREATED"
echo ""
echo "Folder: $PACK_DIR"
echo "Zip: $ZIP_PATH"
echo "SHA256: ${ZIP_PATH}.sha256"
echo "Attestation: out/auditor-pack/${PACK_NAME}-release-attestation.txt"
