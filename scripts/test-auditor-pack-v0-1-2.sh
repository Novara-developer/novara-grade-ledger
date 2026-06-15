#!/usr/bin/env bash
set -euo pipefail

export TZ=UTC
export LC_ALL=C
export NOVARA_FIXED_TIME_UTC="2026-05-26T00:00:00.000Z"

PACK_ROOT="out/auditor-pack"
PACK_NAME="novara-grade-ledger-v0.1.2-deterministic-auditor-pack"
ZIP_PATH="${PACK_ROOT}/${PACK_NAME}-auditor-pack.zip"
HASH_PATH="${ZIP_PATH}.sha256"
FIRST_HASH_PATH="${PACK_ROOT}/${PACK_NAME}-first.sha256"
SECOND_HASH_PATH="${PACK_ROOT}/${PACK_NAME}-second.sha256"

rm -rf "${PACK_ROOT:?}/${PACK_NAME}"
rm -f "$ZIP_PATH" "$HASH_PATH" "$FIRST_HASH_PATH" "$SECOND_HASH_PATH"

bash scripts/make-auditor-pack-v0-1-2.sh
first_hash="$(cut -d ' ' -f 1 "$HASH_PATH")"
printf '%s\n' "$first_hash" > "$FIRST_HASH_PATH"

rm -rf "${PACK_ROOT:?}/${PACK_NAME}"
rm -f "$ZIP_PATH" "$HASH_PATH"

bash scripts/make-auditor-pack-v0-1-2.sh
second_hash="$(cut -d ' ' -f 1 "$HASH_PATH")"
printf '%s\n' "$second_hash" > "$SECOND_HASH_PATH"

if [ "$first_hash" != "$second_hash" ]; then
  echo "FAIL: v0.1.2 auditor pack hashes differ"
  echo "First:  $first_hash"
  echo "Second: $second_hash"
  exit 1
fi

echo "NOVARA v0.1.2 DETERMINISTIC AUDITOR PACK TEST"
echo ""
echo "First SHA-256:  $first_hash"
echo "Second SHA-256: $second_hash"
echo ""
echo "PASS: hashes match"
