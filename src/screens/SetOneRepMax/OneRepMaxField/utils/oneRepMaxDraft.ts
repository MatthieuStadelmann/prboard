// Rules: docs/requirements.md, sections 2 ("Typing a weight") and 6.
import { capRepsForEstimate } from '@/domain/amrap';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { calculateOneRepMax, OneRepMax } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { readTypedWeight } from '@/domain/typedWeight';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';

/**
 * What the user has filled for one lift on the Set 1RM sheet. Nothing is saved until
 * "Save 1RM", so this lives in state only.
 *
 * - `typed`: the 1RM itself, on the number pad.
 * - `estimate`: "Estimate from a set": the set's weight (number pad) and reps (1–8),
 *   plus `nudgeKg`, what the user added or removed with the estimate's stepper.
 */
export type OneRepMaxDraft =
  | { mode: 'typed'; text: string }
  | { mode: 'estimate'; weightText: string; reps: number; nudgeKg: number };

export type EstimateDraft = Extract<OneRepMaxDraft, { mode: 'estimate' }>;

export const EMPTY_DRAFT: OneRepMaxDraft = { mode: 'typed', text: '' };

/**
 * The pull-up "Bodyweight" link in "I know my 1RM": a shortcut for typing 0. The box
 * stays editable; it saves as a tested +0 like a typed 0 (section 2).
 */
export const BODYWEIGHT_DRAFT: OneRepMaxDraft = { mode: 'typed', text: '0' };

/** Opening "Estimate from a set": an empty weight and 3 reps, like the canvas. */
export const NEW_ESTIMATE_DRAFT: EstimateDraft = {
  mode: 'estimate',
  weightText: '',
  reps: 3,
  nudgeKg: 0,
};

/**
 * The AMRAP warning's Change: "Estimate from a set" filled with the AMRAP, 9 reps or
 * more filled as 8 (section 5). 120 × 8 → 152, which the user adjusts.
 */
export const estimateDraftFromAmrap = (
  amrap: Pick<LoggedSet, 'weightKg' | 'reps'>,
): EstimateDraft => {
  const counted = capRepsForEstimate(amrap);
  return { mode: 'estimate', weightText: String(counted.weightKg), reps: counted.reps, nudgeKg: 0 };
};

/**
 * The estimate from the set before any nudge, or `null` while the set weight is empty
 * or refused. The reps stepper stays within 1–8, so Epley always answers.
 */
export const estimateFromSet = (draft: EstimateDraft, equipment: Equipment): OneRepMax | null => {
  const weight = readTypedWeight(draft.weightText, equipment);
  if (weight.kind !== 'weight') return null;
  return calculateOneRepMax(weight.kg, draft.reps, equipment);
};

/**
 * The 1RM a draft saves, or `null` for none (an empty field skips the lift's 1RM).
 * A typed 1RM counts as tested. A nudged estimate stays within the lightest load and
 * 400 kg, and is always estimated: 100 × 1 nudged to 101 was never lifted, so it
 * isn't tested (section 2: tested is the weight itself).
 */
export const readDraftOneRepMax = (
  draft: OneRepMaxDraft,
  equipment: Equipment,
): OneRepMax | null => {
  if (draft.mode === 'typed') {
    const typed = readTypedWeight(draft.text, equipment);
    return typed.kind === 'weight' ? { kg: typed.kg, source: 'tested' } : null;
  }
  const estimate = estimateFromSet(draft, equipment);
  if (!estimate) return null;
  const nudgedKg = estimate.kg + draft.nudgeKg;
  const kg = Math.min(Math.max(nudgedKg, lightestLoadKg(equipment)), MAX_LOAD_KG);
  return { kg, source: kg === estimate.kg ? estimate.source : 'estimated' };
};

/**
 * Nothing typed: no 1RM, or no set weight in "estimate from a set". "Save 1RM" waits for
 * something; anything typed is checked when it's tapped (section 2).
 */
export const isEmptyDraft = (draft: OneRepMaxDraft): boolean =>
  (draft.mode === 'typed' ? draft.text : draft.weightText).trim() === '';

/**
 * The draft once its number-pad text is left: rounded to 0.5, or emptied with the
 * reason it was refused (section 2). The 1RM in typed mode, the set weight in estimate
 * mode.
 */
export const settleDraftText = (
  draft: OneRepMaxDraft,
  equipment: Equipment,
): { draft: OneRepMaxDraft; error: TypedWeightError | null } => {
  if (draft.mode === 'typed') {
    const { text, error } = settleTypedText(draft.text, equipment);
    return { draft: { ...draft, text }, error };
  }
  const { text, error } = settleTypedText(draft.weightText, equipment);
  return { draft: { ...draft, weightText: text }, error };
};
