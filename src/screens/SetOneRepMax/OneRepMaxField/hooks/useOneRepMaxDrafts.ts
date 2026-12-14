import { useState } from 'react';
import { Equipment, LiftKey, LIFTS } from '@/domain/lifts';
import { OneRepMax } from '@/domain/oneRepMax';
import {
  BODYWEIGHT_DRAFT,
  EMPTY_DRAFT,
  estimateFromSet,
  NEW_ESTIMATE_DRAFT,
  OneRepMaxDraft,
  readDraftOneRepMax,
  settleDraftText,
} from '../utils/oneRepMaxDraft';
import type { TypedWeightError } from '@/utils/typedWeightText';

type LiftDraft = { draft: OneRepMaxDraft; error: TypedWeightError | null };

/** One lift's 1RM field, ready to draw. */
export type OneRepMaxDraftEntry = LiftDraft & {
  key: LiftKey;
  equipment: Equipment;
  /** In estimate mode: Epley before the nudge, `null` until the set weight is usable. */
  estimate: OneRepMax | null;
  /** What "Save 1RM" saves for this lift; `null` = no 1RM. */
  oneRepMax: OneRepMax | null;
};

const EMPTY_LIFT_DRAFT: LiftDraft = { draft: EMPTY_DRAFT, error: null };

const findEquipment = (key: LiftKey): Equipment =>
  LIFTS.find((lift) => lift.key === key)!.equipment;

/**
 * The Set 1RM sheet's field, kept in state until "Save 1RM". Number-pad text is checked
 * when the field is left: rounded to 0.5, or emptied with the reason (section 2).
 *
 * @param startDrafts - What a lift's field opens with instead of empty: the AMRAP
 *   warning's Change opens "Estimate from a set" filled with the AMRAP.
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

  /** The number pad: the 1RM itself, or the set's weight in estimate mode. */
  const changeText = (key: LiftKey, text: string) =>
    update(key, ({ draft }) => ({
      draft:
        draft.mode === 'typed' ? { ...draft, text } : { ...draft, weightText: text, nudgeKg: 0 },
      error: null,
    }));

  const settleText = (key: LiftKey) =>
    update(key, ({ draft }) => settleDraftText(draft, findEquipment(key)));

  /** "Estimate from a set" ↔ "I know my 1RM": each switch starts the field over. */
  const toggleEstimate = (key: LiftKey) =>
    update(key, ({ draft }) => ({
      draft: draft.mode === 'typed' ? NEW_ESTIMATE_DRAFT : EMPTY_DRAFT,
      error: null,
    }));

  /** Pull-ups' "Bodyweight" link: fills 0 in "I know my 1RM"; typing another number replaces it. */
  const fillBodyweight = (key: LiftKey) =>
    update(key, () => ({ draft: BODYWEIGHT_DRAFT, error: null }));

  /** A new rep count makes a new estimate, so the nudge starts over. */
  const changeReps = (key: LiftKey, reps: number) =>
    update(key, (current) =>
      current.draft.mode === 'estimate'
        ? { ...current, draft: { ...current.draft, reps, nudgeKg: 0 } }
        : current,
    );

  /** The estimate's stepper: the user disagrees with Epley (section 2). */
  const nudgeEstimate = (key: LiftKey, kg: number) =>
    update(key, (current) => {
      if (current.draft.mode !== 'estimate') return current;
      const estimate = estimateFromSet(current.draft, findEquipment(key));
      if (!estimate) return current;
      return { ...current, draft: { ...current.draft, nudgeKg: kg - estimate.kg } };
    });

  const rows: OneRepMaxDraftEntry[] = visibleKeys.map((key) => {
    const equipment = findEquipment(key);
    const current = drafts[key] ?? EMPTY_LIFT_DRAFT;
    return {
      key,
      equipment,
      ...current,
      estimate:
        current.draft.mode === 'estimate' ? estimateFromSet(current.draft, equipment) : null,
      oneRepMax: readDraftOneRepMax(current.draft, equipment),
    };
  });

  return {
    rows,
    changeText,
    settleText,
    toggleEstimate,
    fillBodyweight,
    changeReps,
    nudgeEstimate,
  };
};
