import { useState } from 'react';
import { LiftKey, LiftKind, LIFTS } from '@/domain/lifts';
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
export type OneRepMaxDraftEntry = LiftDraft &
  LiftKind & {
    key: LiftKey;
    /** What "Save 1RM" saves for this lift; `null` = nothing usable typed yet. */
    oneRepMax: OneRepMax | null;
  };

const EMPTY_LIFT_DRAFT: LiftDraft = { draft: EMPTY_DRAFT, error: null };

const findLiftKind = (key: LiftKey): LiftKind => {
  const { equipment, group } = LIFTS.find((lift) => lift.key === key)!;
  return { equipment, group };
};

/**
 * The Set 1RM sheet's field, kept in state until "Save 1RM": the best set (weight ×
 * reps) and a nudge on its estimate. The weight is checked when its field is left:
 * rounded to 0.5, or emptied with the reason (section 2).
 *
 * @param bodyweightKg - For the pull-ups' estimate; `null` = not typed yet.
 */
export const useOneRepMaxDrafts = (visibleKeys: LiftKey[], bodyweightKg: number | null) => {
  const [drafts, setDrafts] = useState<Partial<Record<LiftKey, LiftDraft>>>({});

  const update = (key: LiftKey, change: (current: LiftDraft) => LiftDraft) =>
    setDrafts((all) => ({ ...all, [key]: change(all[key] ?? EMPTY_LIFT_DRAFT) }));

  /** A new weight makes a new 1RM, so the nudge starts over. */
  const changeText = (key: LiftKey, weightText: string) =>
    update(key, ({ draft }) => ({ draft: { ...draft, weightText, nudgeKg: 0 }, error: null }));

  const settleText = (key: LiftKey) =>
    update(key, ({ draft }) => settleDraftText(draft, findLiftKind(key).equipment));

  /** A new rep count makes a new 1RM, so the nudge starts over. */
  const changeReps = (key: LiftKey, reps: number) =>
    update(key, (current) => ({ ...current, draft: { ...current.draft, reps, nudgeKg: 0 } }));

  /** A new bodyweight makes a new 1RM, so the nudge starts over. */
  const clearNudge = (key: LiftKey) =>
    update(key, (current) => ({ ...current, draft: { ...current.draft, nudgeKg: 0 } }));

  /** The estimate's stepper: the user disagrees with Epley (section 2). */
  const nudgeEstimate = (key: LiftKey, kg: number) =>
    update(key, (current) => {
      const fromSet = readSetOneRepMax(current.draft, findLiftKind(key), bodyweightKg);
      if (!fromSet) return current;
      return { ...current, draft: { ...current.draft, nudgeKg: kg - fromSet.kg } };
    });

  const rows: OneRepMaxDraftEntry[] = visibleKeys.map((key) => {
    const kind = findLiftKind(key);
    const current = drafts[key] ?? EMPTY_LIFT_DRAFT;
    return {
      key,
      ...kind,
      ...current,
      oneRepMax: readDraftOneRepMax(current.draft, kind, bodyweightKg),
    };
  });

  return { rows, changeText, settleText, changeReps, clearNudge, nudgeEstimate };
};
