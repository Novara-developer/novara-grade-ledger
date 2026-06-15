export type ConsoleLanguage = "ja" | "en" | "zh-TW";
export type ConsoleVerificationResult = "MATCH" | "MISMATCH" | "UNVERIFIABLE";

export const VERIFICATION_LABELS: Record<
  ConsoleLanguage,
  Record<ConsoleVerificationResult, string>
> = {
  ja: {
    MATCH: "ルール一致を確認",
    MISMATCH: "ルール不一致を検出",
    UNVERIFIABLE: "確認不能",
  },
  en: {
    MATCH: "Rule consistency confirmed",
    MISMATCH: "Rule inconsistency detected",
    UNVERIFIABLE: "Unverifiable",
  },
  "zh-TW": {
    MATCH: "已確認規則一致",
    MISMATCH: "偵測到規則不一致",
    UNVERIFIABLE: "無法確認",
  },
};

export const INITIAL_VERIFICATION_COPY: Record<
  ConsoleLanguage,
  { label: string; note: string }
> = {
  ja: { label: "未生成", note: "まだReceiptは作成されていません。" },
  en: { label: "Not generated", note: "No receipt has been generated yet." },
  "zh-TW": { label: "尚未產生", note: "尚未產生 Receipt。" },
};

export const ARTIFACT_LABELS: Record<
  ConsoleLanguage,
  Record<"receipt" | "review" | "summary", string>
> = {
  ja: {
    receipt: "計算証跡を保存",
    review: "先生確認メモを保存",
    summary: "学生向け説明を保存",
  },
  en: {
    receipt: "Save calculation evidence",
    review: "Save teacher review note",
    summary: "Save student explanation",
  },
  "zh-TW": {
    receipt: "保存計算軌跡",
    review: "保存教師確認備註",
    summary: "保存學生說明",
  },
};

export function verificationLabel(
  language: ConsoleLanguage,
  result: ConsoleVerificationResult
): string {
  return VERIFICATION_LABELS[language][result];
}
