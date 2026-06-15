#!/usr/bin/env bash
set -e

PACK_DIR="out/auditor-pack/novara-grade-ledger-v0.1"
ZIP_PATH="out/auditor-pack/novara-grade-ledger-v0.1-auditor-pack.zip"

rm -rf "$PACK_DIR"
mkdir -p "$PACK_DIR"

npm run test:grade
npm run demo:grade
npm run report:grade

cp README.md "$PACK_DIR/README.md"
cp package.json "$PACK_DIR/package.json"

mkdir -p "$PACK_DIR/docs"
cp -R docs "$PACK_DIR/"

mkdir -p "$PACK_DIR/data"
cp data/sample-grade-ledger.json "$PACK_DIR/data/sample-grade-ledger.json"

mkdir -p "$PACK_DIR/receipts"
cp out/grade-ledger/*.json "$PACK_DIR/receipts/"

mkdir -p "$PACK_DIR/report"
cp out/grade-ledger/report.html "$PACK_DIR/report/report.html"

cat > "$PACK_DIR/MANIFEST.txt" <<MANIFEST
Novara Grade Ledger v0.1 Auditor Pack

Status:
Working local prototype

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
data/sample-grade-ledger.json
receipts/
report/report.html

Core claim:
Novara does not prove that a grade is fair.
Novara proves whether a specific grade decision had verifiable procedural evidence at the time it was made.

Current limitations:
Transparency log is mock.
Verifier operator is mock.
Signatures are mock.
Dataset is synthetic.
This is not legal compliance certification.
MANIFEST

rm -f "$ZIP_PATH"
cd out/auditor-pack
zip -r "novara-grade-ledger-v0.1-auditor-pack.zip" "novara-grade-ledger-v0.1" >/dev/null

echo "NOVARA AUDITOR PACK CREATED"
echo ""
echo "Folder: $PACK_DIR"
echo "Zip: $ZIP_PATH"
