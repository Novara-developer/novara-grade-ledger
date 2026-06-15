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

export function verificationLabel(
  language: ConsoleLanguage,
  result: ConsoleVerificationResult
): string {
  return VERIFICATION_LABELS[language][result];
}
