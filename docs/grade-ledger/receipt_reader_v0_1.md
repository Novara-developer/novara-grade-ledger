# Novara Receipt Reader v0.1 UI Label Contract

Status: Phase 1 draft. This document defines display copy only. It does not change Grade Ledger v0.1.5 receipt, verifier, or runner behavior.

## Fixed header

> これは計算記録です。証明書ではありません。  
> 先生のルールと計算結果の一致を記録・確認するためのReceiptです。

## Verification status labels

| Internal code | Visible Japanese label |
| --- | --- |
| `MATCH` | ルール一致を確認 |
| `MISMATCH` | ルール不一致を検出 |
| `UNVERIFIABLE` | 確認不能 |
| `HUMAN_REVIEW_REQUIRED` | 先生による個別対応あり・要確認 |

Internal codes are data values and must not be used as visible UI labels.

## Required annotations

### Rule matched

先生のルールと計算結果が一致しています。成績の正しさ・公平性を意味しません。採点ルールへの疑問は、先生または学校の所定手続きに従って確認してください。

### Rule mismatch

計算上の不一致を検出しました。原因の確認が必要です。入力差分、ルール差分、計算差分、Receipt破損などの可能性があります。

## Human review

- 先生による個別対応あり
- 先生による個別対応の記録なし
- この調整の妥当性はNovaraは判断しません。個別対応があった事実を記録しています。

## Fixed footer

> Novaraは成績の正しさ・公平性を保証しません。計算過程と改ざん検知情報を記録します。

## Copy controls

`FORBIDDEN_COPY` entries are automatic validation failures. `RISKY_COPY_PATTERNS` are review warnings because a term may be necessary inside a clear disclaimer. Product copy must prefer the alternatives defined in `shared/receiptReaderCopyV01.ts` and preserve the distinction between calculation consistency and grade correctness or fairness.
