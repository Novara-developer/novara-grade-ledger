#!/usr/bin/env bash
set -e

echo "=== Novara Grade Ledger Demo ==="
echo ""
echo "Step 1: Generate receipts from sample grade data"
npm run verify:grade

echo ""
echo "Step 2: Verify a valid MATCH receipt"
npm run verify:receipt -- out/grade-ledger/GRADE-ITM101-STUDENT001.json

echo ""
echo "Step 3: Verify an original MISMATCH receipt"
npm run verify:receipt -- out/grade-ledger/GRADE-ITM101-STUDENT002.json

echo ""
echo "Step 4: Create a tampered receipt"
node <<'NODE'
const fs = require("fs");

const src = "out/grade-ledger/GRADE-ITM101-STUDENT002.json";
const dst = "out/grade-ledger/GRADE-ITM101-STUDENT002-TAMPERED.json";

const data = JSON.parse(fs.readFileSync(src, "utf8"));

for (const check of data.checks) {
  if (check.result === "FAIL") {
    check.result = "PASS";
    delete check.fail_code;
  }
}

data.verdict.result = "MATCH";
data.verdict.fail_codes = [];
data.declared_result.declared_total = "100.00";

fs.writeFileSync(dst, JSON.stringify(data, null, 2) + "\n");
console.log("Tampered receipt written:", dst);
NODE

echo ""
echo "Step 5: Verify the tampered receipt"
npm run verify:receipt -- out/grade-ledger/GRADE-ITM101-STUDENT002-TAMPERED.json
