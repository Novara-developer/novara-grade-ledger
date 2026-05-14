import { ExplanationCode, CODE_TO_KIND, DiffExplanationKind } from './explanation-codes';

// Per-code facts schema (TypeScript interfaces / docs)
export interface RuleDropLowestFacts {
  componentId: string; // component id (eg: 'homework')
  droppedCount: number; // how many items were dropped
  beforeCount: number; // number of items before drop
  afterCount: number; // number of items after drop
  avgBefore: number; // average percent before drop (0-100)
  avgAfter: number; // average percent after drop (0-100)
}

export interface RuleMinRequiredRatioFacts {
  componentId: string; // usually 'attendance'
  attended: number; // count
  maxAttendance: number; // max count across students
  ratio: number; // attended / maxAttendance
  requiredRatio: number; // configured minimum (0-1)
}

export interface InputComponentScoreMissingFacts {
  componentId: string;
}

export interface InputFinalRecordMismatchFacts {
  originalNumeric?: number | null; // original stored final value (if any)
  recomputedNumeric: number; // recomputed numeric value
}

export interface CalcWeightEffectFacts {
  componentId: string;
  weight: number; // component weight (0-1)
  contributionBefore?: number; // optional component contribution before (numeric 0-100 scaled by weight if available)
  contributionAfter?: number; // optional component contribution after
}

export interface CalcTotalChangedFacts {
  originalTotal?: number | null;
  recomputedTotal: number;
  delta: number;
}

export interface CalcLetterChangedFacts {
  originalLetter?: string | null;
  recomputedLetter: string;
  originalNumeric?: number | null;
  recomputedNumeric?: number;
}

// Union of all facts shapes; keyed by ExplanationCode in a discriminated way via helper types
export type ExplanationFacts =
  | ({ code: 'RULE_DROP_LOWEST_APPLIED' } & RuleDropLowestFacts)
  | ({ code: 'RULE_MIN_REQUIRED_RATIO_VIOLATED' } & RuleMinRequiredRatioFacts)
  | ({ code: 'INPUT_COMPONENT_SCORE_MISSING' } & InputComponentScoreMissingFacts)
  | ({ code: 'INPUT_FINAL_RECORD_MISMATCH' } & InputFinalRecordMismatchFacts)
  | ({ code: 'CALC_WEIGHT_EFFECT' } & CalcWeightEffectFacts)
  | ({ code: 'CALC_TOTAL_CHANGED' } & CalcTotalChangedFacts)
  | ({ code: 'CALC_LETTER_CHANGED' } & CalcLetterChangedFacts)
  | ({ code: 'RULE_ATTENDANCE_APPLIED' } & RuleMinRequiredRatioFacts)
  | ({ code: 'RULE_COMPONENT_APPLIED' } & { componentId: string });

// Explanation object shape (canonical)
export type DiffExplanation = {
  component_id?: string;
  rule_id?: string;
  // kind must be derived from code via CODE_TO_KIND; don't let callers set arbitrary kind
  kind: DiffExplanationKind;
  code: ExplanationCode;
  // impact is an estimated value unless explicitly exact; name indicates estimate
  impact_numeric_estimate?: number | null;
  impact_confidence?: 'estimated' | 'exact' | 'unknown';
  facts: Record<string, unknown>;
  message: string;
};

// Minimal runtime validator helpers (no external deps)
function hasKeys(obj: any, keys: string[]) {
  if (!obj || typeof obj !== 'object') return false;
  for (const k of keys) {
    if (!(k in obj)) return false;
  }
  return true;
}

export function validateFactsForCode(code: ExplanationCode, facts: Record<string, unknown>): { ok: boolean; missing?: string[] } {
  switch (code) {
    case 'RULE_DROP_LOWEST_APPLIED':
      if (hasKeys(facts, ['componentId', 'droppedCount', 'beforeCount', 'afterCount', 'avgBefore', 'avgAfter'])) return { ok: true };
      return { ok: false, missing: ['componentId','droppedCount','beforeCount','afterCount','avgBefore','avgAfter'].filter(k => !(k in facts)) };
    case 'RULE_MIN_REQUIRED_RATIO_VIOLATED':
      if (hasKeys(facts, ['componentId', 'attended', 'maxAttendance', 'ratio', 'requiredRatio'])) return { ok: true };
      return { ok: false, missing: ['componentId','attended','maxAttendance','ratio','requiredRatio'].filter(k => !(k in facts)) };
    case 'INPUT_COMPONENT_SCORE_MISSING':
      if (hasKeys(facts, ['componentId'])) return { ok: true };
      return { ok: false, missing: ['componentId'].filter(k => !(k in facts)) };
    case 'INPUT_FINAL_RECORD_MISMATCH':
      if (hasKeys(facts, ['recomputedNumeric'])) return { ok: true };
      return { ok: false, missing: ['recomputedNumeric'].filter(k => !(k in facts)) };
    case 'CALC_WEIGHT_EFFECT':
      if (hasKeys(facts, ['componentId','weight'])) return { ok: true };
      return { ok: false, missing: ['componentId','weight'].filter(k => !(k in facts)) };
    case 'CALC_TOTAL_CHANGED':
      if (hasKeys(facts, ['recomputedTotal','delta'])) return { ok: true };
      return { ok: false, missing: ['recomputedTotal','delta'].filter(k => !(k in facts)) };
    case 'CALC_LETTER_CHANGED':
      if (hasKeys(facts, ['recomputedLetter'])) return { ok: true };
      return { ok: false, missing: ['recomputedLetter'].filter(k => !(k in facts)) };
    case 'RULE_ATTENDANCE_APPLIED':
      if (hasKeys(facts, ['componentId','attended','maxAttendance','ratio'])) return { ok: true };
      return { ok: false, missing: ['componentId','attended','maxAttendance','ratio'].filter(k => !(k in facts)) };
    case 'RULE_COMPONENT_APPLIED':
      if (hasKeys(facts, ['componentId'])) return { ok: true };
      return { ok: false, missing: ['componentId'].filter(k => !(k in facts)) };
    default:
      return { ok: true };
  }
}

// Additional semantic invariant checks beyond key presence. Returns true if invariants pass.
export function validateFactsInvariants(code: ExplanationCode, facts: Record<string, any>): { ok: boolean; reason?: string } {
  try {
    switch (code) {
      case 'RULE_DROP_LOWEST_APPLIED': {
        const before = Number(facts.beforeCount ?? NaN);
        const after = Number(facts.afterCount ?? NaN);
        if (!Number.isFinite(before) || !Number.isFinite(after)) return { ok: false, reason: 'beforeCount/afterCount must be numbers' };
        if (before < after) return { ok: false, reason: 'beforeCount must be >= afterCount' };
        return { ok: true };
      }
      case 'RULE_MIN_REQUIRED_RATIO_VIOLATED':
      case 'RULE_ATTENDANCE_APPLIED': {
        const ratio = Number(facts.ratio ?? NaN);
        if (!Number.isFinite(ratio)) return { ok: false, reason: 'ratio must be numeric' };
        if (ratio < 0 || ratio > 1) return { ok: false, reason: 'ratio must be between 0 and 1' };
        return { ok: true };
      }
      case 'CALC_WEIGHT_EFFECT': {
        const weight = Number(facts.weight ?? NaN);
        if (!Number.isFinite(weight)) return { ok: false, reason: 'weight must be numeric' };
        if (weight < 0 || weight > 1) return { ok: false, reason: 'weight must be between 0 and 1' };
        return { ok: true };
      }
      default:
        return { ok: true };
    }
  } catch (err) {
    return { ok: false, reason: String(err) };
  }
}

// Helper to form stable rule_id strings for component/course rules. Avoid free-form rule ids.
export function ruleIdForComponent(componentId: string, ruleName: string) {
  return `component:${componentId}:${ruleName}`;
}

export function ruleIdForCourse(ruleName: string) {
  return `course:${ruleName}`;
}

export type ImpactContext = {
  // component weight (0..1) when applicable
  weight?: number;
};

// Suggest an impact numeric value derived from facts (best-effort). Return undefined if unknown.
export function suggestImpactFor(code: ExplanationCode, facts: Record<string, any>, ctx?: ImpactContext): number | undefined {
  try {
    switch (code) {
      case 'RULE_DROP_LOWEST_APPLIED': {
        const avgBefore = Number(facts.avgBefore ?? NaN);
        const avgAfter = Number(facts.avgAfter ?? NaN);
        const weight = Number(ctx?.weight ?? 0);
        if (!Number.isFinite(avgBefore) || !Number.isFinite(avgAfter)) return undefined;
        return weight ? weight * (avgAfter - avgBefore) : (avgAfter - avgBefore);
      }
      case 'RULE_MIN_REQUIRED_RATIO_VIOLATED': {
        const ratio = Number(facts.ratio ?? NaN);
        const weight = Number(ctx?.weight ?? 0);
        if (!Number.isFinite(ratio)) return undefined;
        // attendance component contributes ratio*100 when satisfied, 0 when violated; impact approximated as weight * (0 - ratio*100)
        return weight ? weight * (0 - ratio * 100) : (0 - ratio * 100);
      }
      case 'INPUT_FINAL_RECORD_MISMATCH': {
        const orig = Number(facts.originalNumeric ?? NaN);
        const rec = Number(facts.recomputedNumeric ?? NaN);
        if (!Number.isFinite(rec)) return undefined;
        if (!Number.isFinite(orig)) return rec;
        return rec - orig;
      }
      case 'CALC_TOTAL_CHANGED': {
        const delta = Number(facts.delta ?? NaN);
        if (!Number.isFinite(delta)) return undefined;
        return delta;
      }
      case 'CALC_LETTER_CHANGED': {
        const rec = Number(facts.recomputedNumeric ?? NaN);
        const orig = Number(facts.originalNumeric ?? NaN);
        if (!Number.isFinite(rec)) return undefined;
        if (!Number.isFinite(orig)) return rec;
        return rec - orig;
      }
      case 'CALC_WEIGHT_EFFECT': {
        const weight = Number(facts.weight ?? ctx?.weight ?? NaN);
        const beforeC = Number(facts.contributionBefore ?? NaN);
        const afterC = Number(facts.contributionAfter ?? NaN);
        if (Number.isFinite(beforeC) && Number.isFinite(afterC)) return weight * (afterC - beforeC);
        return Number.isFinite(weight) ? weight : undefined;
      }
      default:
        return undefined;
    }
  } catch (_) {
    return undefined;
  }
}

// Factory that builds a canonical DiffExplanation and validates facts
export function makeExplanation(code: ExplanationCode, facts: Record<string, unknown>, message: string, ctx?: ImpactContext): { ok: true; explanation: DiffExplanation } | { ok: false; error: string } {
  const kind = CODE_TO_KIND[code];
  const v = validateFactsForCode(code, facts as Record<string, unknown>);
  if (!v.ok) {
    return { ok: false, error: `Missing facts keys: ${v.missing?.join(', ')}` };
  }
  const suggested = suggestImpactFor(code, facts as Record<string, any>, ctx);
  const explanation: DiffExplanation = {
    kind,
    code,
    facts: facts as Record<string, unknown>,
    message,
    impact_numeric_estimate: suggested ?? null,
    impact_confidence: suggested !== undefined ? 'estimated' : 'unknown',
  };
  return { ok: true, explanation };
}

// Example export for convenience
export const EXAMPLE_CODES = {
  DROP_LOWEST: 'RULE_DROP_LOWEST_APPLIED' as ExplanationCode,
  MIN_REQUIRED_RATIO_VIOLATED: 'RULE_MIN_REQUIRED_RATIO_VIOLATED' as ExplanationCode,
};
