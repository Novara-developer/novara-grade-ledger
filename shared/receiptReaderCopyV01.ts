export const UI_LABELS = {
  receiptTitle: "Novara Receipt Reader",
  verificationStatus: "確認結果",
  statusDetails: "確認内容",
  humanReview: "先生による個別対応",
  integrityInformation: "改ざん検知情報",
} as const;

export const VERIFICATION_STATUS = {
  MATCH: "ルール一致を確認",
  MISMATCH: "ルール不一致を検出",
  UNVERIFIABLE: "確認不能",
  HUMAN_REVIEW_REQUIRED: "先生による個別対応あり・要確認",
} as const;

export const STATUS_ANNOTATIONS = {
  RULE_MATCHED:
    "先生のルールと計算結果が一致しています。成績の正しさ・公平性を意味しません。採点ルールへの疑問は、先生または学校の所定手続きに従って確認してください。",
  RULE_MISMATCH:
    "計算上の不一致を検出しました。原因の確認が必要です。入力差分、ルール差分、計算差分、Receipt破損などの可能性があります。",
  UNVERIFIABLE:
    "このReceiptは現在の確認条件では確認できません。元データ、形式、または確認環境を確認してください。",
  HUMAN_REVIEW_REQUIRED:
    "先生による個別対応の記録があります。内容は先生または学校の所定手続きに従って確認してください。",
} as const;

export const HEADER_FIXED = {
  disclaimer: "これは計算記録です。証明書ではありません。",
  purpose:
    "先生のルールと計算結果の一致を記録・確認するためのReceiptです。",
} as const;

export const FOOTER_FIXED =
  "Novaraは成績の正しさ・公平性を保証しません。計算過程と改ざん検知情報を記録します。" as const;

export const HUMAN_REVIEW_LABELS = {
  exists: "先生による個別対応あり",
  none: "先生による個別対応の記録なし",
  disclaimer:
    "この調整の妥当性はNovaraは判断しません。個別対応があった事実を記録しています。",
} as const;

export const DOCS_LONG_TEXT = {
  scope:
    "Receipt Readerは、記録されたルール、入力、計算結果、および改ざん検知情報を読みやすく表示するためのものです。成績そのものの妥当性を判定するものではありません。",
  questions:
    "採点ルール、入力内容、個別対応に疑問がある場合は、先生または学校の所定手続きに従って確認してください。",
} as const;

export const FORBIDDEN_COPY = [
  "正しい成績",
  "公平な評価",
  "Novaraが承認",
  "改ざん不能",
  "完全保証",
  "AIが確認",
  "安心してください",
  "この成績は信頼できます",
  "Novaraがお墨付きを与えました",
  "成績が正しいことを確認しました",
  "先生が間違えました",
  "不正が検出されました",
  "この判断は正当です",
] as const;

export const RISKY_COPY_PATTERNS = [
  "保証",
  "承認",
  "認定",
  "お墨付き",
  "正当",
  "公平",
  "正しい",
  "完全",
  "改ざん不能",
  "安心",
] as const;

export const COPY_ALTERNATIVES = {
  correctness: "先生のルールと計算結果の一致を確認しました",
  fairness: "公平性については判断しません",
  approval: "記録された内容を表示します",
  tamperProof: "改ざん検知情報を記録します",
  assurance: "確認条件と結果を確認してください",
} as const;

export const COPY_VALIDATION_RULES = {
  forbiddenCopySeverity: "ERROR",
  riskyCopySeverity: "REVIEW_WARNING",
  internalStatusCodesMustNotBeVisibleLabels: true,
  requiredAnnotationKeys: ["RULE_MATCHED", "RULE_MISMATCH"],
  requiredHumanReviewStates: ["exists", "none"],
} as const;
