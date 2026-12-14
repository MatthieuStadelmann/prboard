// Rules: docs/requirements.md, section 2 ("one form: your best set", "Typing a weight").
import { capRepsForEstimate } from '@/domain/amrap';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { calculateOneRepMax, OneRepMax } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { readTypedWeight } from '@/domain/typedWeight';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';

/**
 * What the user has filled for one lift on the Set 1RM sheet: their best set, the weight
 * on the number pad × reps (1–8). 1 rep is the 1RM itself (tested); more reps give an
 * estimate, which `nudgeKg` moves when the user disagrees with it. Nothing is saved
 * until "Save 1RM", so this lives in state only.
 */
export type OneRepMaxDraft = { weightText: string; reps: number; nudgeKg: number };

/** A new sheet: no weight, 1 rep, so typing a 1RM you know needs nothing else. */
export const EMPTY_DRAFT: OneRepMaxDraft = { weightText: '', reps: 1, nudgeKg: 0 };

/**
 * The AMRAP warning's Change: the sheet filled with the AMRAP, 9 reps or more filled as 8
 * (section 5). 120 × 8 → 152, which the user adjusts.
 */
export const draftFromAmrap = (amrap: Pick<LoggedSet, 'weightKg' | 'reps'>): OneRepMaxDraft => {
  const counted = capRepsForEstimate(amrap);
  return { weightText: String(counted.weightKg), reps: counted.reps, nudgeKg: 0 };
};

/**
 * The 1RM from the set before any nudge (tested at 1 rep, estimated above), or `null`
 * while the weight is empty or refused. The reps stepper stays within 1–8, so Epley
 * always answers.
 */
export const readSetOneRepMax = (draft: OneRepMaxDraft, equipment: Equipment): OneRepMax | null => {
  const weight = readTypedWeight(draft.weightText, equipment);
  if (weight.kind !== 'weight') return null;
  return calculateOneRepMax(weight.kg, draft.reps, equipment);
};

/**
 * The 1RM a draft saves, or `null` for none. A nudged 1RM stays within the lightest load
 * and 400 kg, and is always estimated: 100 × 1 nudged to 101 was never lifted, so it
 * isn't tested (section 2: tested is the weight itself).
 */
export const readDraftOneRepMax = (
  draft: OneRepMaxDraft,
  equipment: Equipment,
): OneRepMax | null => {
  const fromSet = readSetOneRepMax(draft, equipment);
  if (!fromSet) return null;
  const nudgedKg = fromSet.kg + draft.nudgeKg;
  const kg = Math.min(Math.max(nudgedKg, lightestLoadKg(equipment)), MAX_LOAD_KG);
  return { kg, source: kg === fromSet.kg ? fromSet.source : 'estimated' };
};

/** No weight typed: "Save 1RM" waits; anything typed is checked when it's tapped (section 2). */
export const isEmptyDraft = (draft: OneRepMaxDraft): boolean => draft.weightText.trim() === '';

/**
 * The draft once the weight's number pad is left: rounded to 0.5, or emptied with the
 * reason it was refused (section 2).
 */
export const settleDraftText = (
  draft: OneRepMaxDraft,
  equipment: Equipment,
): { draft: OneRepMaxDraft; error: TypedWeightError | null } => {
  const { text, error } = settleTypedText(draft.weightText, equipment);
  return { draft: { ...draft, weightText: text }, error };
};
