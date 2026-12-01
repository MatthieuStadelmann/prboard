// Rules: docs/requirements.md, sections 2 ("Typing a weight") and 6.
import type { Equipment } from '@/domain/lifts';
import { calculateOneRepMax, OneRepMax } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { readTypedWeight, TypedWeight } from '@/domain/typedWeight';
import { formatKg } from '@/format';

/**
 * What the user has filled for one lift on "Your 1RMs". Nothing is saved until
 * "Start using PR Board", so this lives in state only.
 *
 * - `typed`: the 1RM itself, on the number pad.
 * - `estimate`: "Estimate from a set": the set's weight (number pad) and reps (1–10),
 *   plus `nudgeKg`, what the user added or removed with the estimate's stepper.
 */
export type OneRepMaxDraft =
  | { mode: 'typed'; text: string }
  | { mode: 'estimate'; weightText: string; reps: number; nudgeKg: number };

export type EstimateDraft = Extract<OneRepMaxDraft, { mode: 'estimate' }>;

export const EMPTY_DRAFT: OneRepMaxDraft = { mode: 'typed', text: '' };

/** Opening "Estimate from a set": an empty weight and 3 reps, like the canvas. */
export const NEW_ESTIMATE_DRAFT: EstimateDraft = {
  mode: 'estimate',
  weightText: '',
  reps: 3,
  nudgeKg: 0,
};

/** Why a typed weight was refused: one of `strings.typedWeight`. */
export type TypedWeightError = Exclude<TypedWeight['kind'], 'empty' | 'weight'>;

/**
 * What a number-pad field shows once the user leaves it: the weight rounded to 0.5
 * (132.7 → "132.5"), or emptied with the reason when it's refused ("the value isn't
 * kept").
 */
export const settleTypedText = (
  text: string,
  equipment: Equipment,
): { text: string; error: TypedWeightError | null } => {
  const typed = readTypedWeight(text, equipment);
  if (typed.kind === 'empty') return { text: '', error: null };
  if (typed.kind === 'weight') return { text: formatKg(typed.kg), error: null };
  return { text: '', error: typed.kind };
};

/**
 * The estimate from the set before any nudge, or `null` while the set weight is empty
 * or refused. The reps stepper stays within 1–10, so Epley always answers.
 */
export const estimateFromSet = (draft: EstimateDraft, equipment: Equipment): OneRepMax | null => {
  const weight = readTypedWeight(draft.weightText, equipment);
  if (weight.kind !== 'weight') return null;
  return calculateOneRepMax(weight.kg, draft.reps, equipment);
};

/**
 * The 1RM a draft saves, or `null` for none (an empty field skips the lift's 1RM).
 * A typed 1RM counts as tested. A nudged estimate stays within the lightest load and
 * 400 kg.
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
  return {
    ...estimate,
    kg: Math.min(Math.max(nudgedKg, lightestLoadKg(equipment)), MAX_LOAD_KG),
  };
};
