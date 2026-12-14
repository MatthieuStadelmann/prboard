import { useState } from 'react';
import { Equipment, LiftKey, LIFTS } from '@/domain/lifts';
import { OneRepMax } from '@/domain/oneRepMax';
import {
  EMPTY_DRAFT,
  OneRepMaxDraft,
  readDraftOneRepMax,
  readSetOneRepMax,
  settleDraftText,
} from '../utils/oneRepMaxDraft';
import type { TypedWeightError } from '@/utils/typedWeightText';

type LiftDraft = { draft: OneRepMaxDraft; error: TypedWeightError | null };

/** One lift's 1RM field, ready to draw. */
export type OneRepMaxDraftEntry = LiftDraft & {
  key: LiftKey;
  equipment: Equipment;
  /** What "Save 1RM" saves for this lift; `null` = nothing usable typed yet. */
  oneRepMax: OneRepMax | null;
};

const EMPTY_LIFT_DRAFT: LiftDraft = { draft: EMPTY_DRAFT, error: null };

const findEquipment = (key: LiftKey): Equipment =>
  LIFTS.find((lift) => lift.key === key)!.equipment;

/**
 * The Set 1RM sheet's field, kept in state until "Save 1RM": the best set (weight ×
 * reps) and a nudge on its estimate. The weight is checked when its field is left:
 * rounded to 0.5, or emptied with the reason (section 2).
 *
 * @param startDrafts - What a lift's field opens with instead of empty: the AMRAP
 *   warning's Change opens it filled with the AMRAP.
 */
export const useOneRepMaxDrafts = (
  visibleKeys: LiftKey[],
  startDrafts: Partial<Record<LiftKey, OneRepMaxDraft>> = {},
) => {
  const [drafts, setDrafts] = useState<Partial<Record<LiftKey, LiftDraft>>>(() =>
    Object.fromEntries(
      Object.entries(startDrafts).map(([key, draft]) => [key, { draft, error: null }]),
    ),
  );

  const update = (key: LiftKey, change: (current: LiftDraft) => LiftDraft) =>
    setDrafts((all) => ({ ...all, [key]: change(all[key] ?? EMPTY_LIFT_DRAFT) }));

  /** A new weight makes a new 1RM, so the nudge starts over. */
  const changeText = (key: LiftKey, weightText: string) =>
    update(key, ({ draft }) => ({ draft: { ...draft, weightText, nudgeKg: 0 }, error: null }));

  const settleText = (key: LiftKey) =>
    update(key, ({ draft }) => settleDraftText(draft, findEquipment(key)));

  /** Pull-ups' "use bodyweight": a shortcut for typing 0; the reps stay. */
  const fillBodyweight = (key: LiftKey) => changeText(key, '0');

  /** A new rep count makes a new 1RM, so the nudge starts over. */
  const changeReps = (key: LiftKey, reps: number) =>
    update(key, (current) => ({ ...current, draft: { ...current.draft, reps, nudgeKg: 0 } }));

  /** The estimate's stepper: the user disagrees with Epley (section 2). */
  const nudgeEstimate = (key: LiftKey, kg: number) =>
    update(key, (current) => {
      const fromSet = readSetOneRepMax(current.draft, findEquipment(key));
      if (!fromSet) return current;
      return { ...current, draft: { ...current.draft, nudgeKg: kg - fromSet.kg } };
    });

  const rows: OneRepMaxDraftEntry[] = visibleKeys.map((key) => {
    const equipment = findEquipment(key);
    const current = drafts[key] ?? EMPTY_LIFT_DRAFT;
    return { key, equipment, ...current, oneRepMax: readDraftOneRepMax(current.draft, equipment) };
  });

  return { rows, changeText, settleText, fillBodyweight, changeReps, nudgeEstimate };
};
