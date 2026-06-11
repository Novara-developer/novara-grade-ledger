#!/usr/bin/env bash
set -euo pipefail

export TZ=UTC
export LC_ALL=C
export NOVARA_FIXED_TIME_UTC="2026-05-26T00:00:00.000Z"

VERSION="v0.1.2-deterministic-auditor-pack"
PACK_NAME="novara-grade-ledger-${VERSION}"
PACK_ROOT="out/auditor-pack"
PACK_DIR="${PACK_ROOT}/${PACK_NAME}"
ZIP_PATH="${PACK_ROOT}/${PACK_NAME}-auditor-pack.zip"
FIXED_TOUCH_TIME="202605260000.00"

rm -rf "$PACK_DIR"
rm -f "$ZIP_PATH" "${ZIP_PATH}.sha256"

mkdir -p "$PACK_DIR"

npm run test:grade
npm run demo:grade
npm run report:grade

cp README.md "$PACK_DIR/README.md"
cp package.json "$PACK_DIR/package.json"

mkdir -p "$PACK_DIR/docs"
cp -R docs "$PACK_DIR/"
rm -f "$PACK_DIR/docs/grade-ledger/release_v0_1_2_package_hash.txt"

mkdir -p "$PACK_DIR/prompts"
cp prompts/codex_v0_1_1_signed_receipts.md "$PACK_DIR/prompts/codex_v0_1_1_signed_receipts.md"
cp prompts/codex_v0_1_2_deterministic_auditor_pack.md "$PACK_DIR/prompts/codex_v0_1_2_deterministic_auditor_pack.md"

mkdir -p "$PACK_DIR/data"
cp data/sample-grade-ledger.json "$PACK_DIR/data/sample-grade-ledger.json"

mkdir -p "$PACK_DIR/receipts"
cp out/grade-ledger/GRADE-ITM101-STUDENT001.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT001.json"
cp out/grade-ledger/GRADE-ITM101-STUDENT002.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT002.json"
cp out/grade-ledger/GRADE-ITM101-STUDENT002-TAMPERED.json "$PACK_DIR/receipts/GRADE-ITM101-STUDENT002-TAMPERED.json"

mkdir -p "$PACK_DIR/report"
cp out/grade-ledger/report.html "$PACK_DIR/report/report.html"

cat > "$PACK_DIR/MANIFEST.txt" <<MANIFEST
Novara Grade Ledger v0.1.2 Deterministic Auditor Pack

Status:
Working local prototype

Base tag:
v0.1.1-signed-receipts

Deterministic build timestamp:
${NOVARA_FIXED_TIME_UTC}

Generated at:
${NOVARA_FIXED_TIME_UTC}

Confirmed commands:
npm run test:grade
npm run demo:grade
npm run report:grade

Included:
README.md
package.json
docs/
  except docs/grade-ledger/release_v0_1_2_package_hash.txt, which records this generated ZIP hash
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
- produce deterministic auditor pack output from fixed inputs and timestamp

v0.1.1 fields retained:
schema_version
issuer
policy_of_record
por_digest
receipt_signature

Deterministic packaging controls:
- NOVARA_FIXED_TIME_UTC=${NOVARA_FIXED_TIME_UTC}
- TZ=UTC
- LC_ALL=C
- normalized file and directory modification times
- sorted ZIP file list
- ZIP extra attributes stripped with zip -X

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

find "$PACK_DIR" -exec touch -t "$FIXED_TOUCH_TIME" {} +

FILE_LIST="${PACK_ROOT}/${PACK_NAME}-file-list.txt"
rm -f "$FILE_LIST"
(
  cd "$PACK_ROOT"
  find "$PACK_NAME" -print | sort > "$(basename "$FILE_LIST")"
  zip -X -q "${PACK_NAME}-auditor-pack.zip" -@ < "$(basename "$FILE_LIST")"
)
rm -f "$FILE_LIST"

touch -t "$FIXED_TOUCH_TIME" "$ZIP_PATH"
shasum -a 256 "$ZIP_PATH" | tee "${ZIP_PATH}.sha256"
touch -t "$FIXED_TOUCH_TIME" "${ZIP_PATH}.sha256"

cat > "${PACK_ROOT}/${PACK_NAME}-release-attestation.txt" <<MANIFEST
Novara Grade Ledger v0.1.2 Deterministic Auditor Pack Release Attestation

Status:
Working local prototype

Base tag:
v0.1.1-signed-receipts

Generated at:
${NOVARA_FIXED_TIME_UTC}

Deterministic build timestamp:
${NOVARA_FIXED_TIME_UTC}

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
- produce deterministic auditor pack output from fixed inputs and timestamp

Confirmed commands:
npm run test:grade
npm run demo:grade
npm run report:grade
npm run pack:auditor:v0.1.2
npm run test:auditor-pack:v0.1.2

Important limitation:
This prototype uses mock transparency logs, mock verifier operators, a fixed local demo Ed25519 signing key, and synthetic sample data.
It is not production PKI.
It is not a legal compliance guarantee, ISO certification, or EU AI Act conformity assessment.

Core claim:
Novara does not prove that a grade is fair.
Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.
MANIFEST
touch -t "$FIXED_TOUCH_TIME" "${PACK_ROOT}/${PACK_NAME}-release-attestation.txt"

echo "NOVARA v0.1.2 DETERMINISTIC AUDITOR PACK CREATED"
echo ""
echo "Folder: $PACK_DIR"
echo "Zip: $ZIP_PATH"
echo "SHA256: ${ZIP_PATH}.sha256"
echo "Attestation: ${PACK_ROOT}/${PACK_NAME}-release-attestation.txt"
