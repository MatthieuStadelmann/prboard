import { useState } from 'react';
import type { PercentBase } from '@/domain/loads';
import type { LoggedSet } from '@/domain/logs';
import {
  changeFillKg,
  changePercent,
  changeSchemeReps,
  changeSet,
  changeSetCount,
  hasChanged,
  LogDraft,
  markLastSetAmrap,
  switchMode,
  WeightMode,
} from '../utils/logDraft';
import { mergeTypedCounts } from '../utils/typedCount';

/**
 * The log being filled in: the scheme pre-fills the sets, the user fixes the
 * exceptions (section 4). `isChanged` drives "Discard this log?" and
 * an edited log's Save.
 *
 * @param initial - Read once, on the first render.
 */
export const useLogDraft = (initial: LogDraft, percentBase: PercentBase | null) => {
  const [start] = useState(initial);
  const [draft, setDraft] = useState(initial);

  return {
    draft,
    isChanged: hasChanged(start, draft),
    changePercent: (percent: number) => {
      if (percentBase) setDraft((current) => changePercent(current, percent, percentBase));
    },
    changeFillKg: (kg: number) => setDraft((current) => changeFillKg(current, kg)),
    switchMode: (mode: WeightMode) => setDraft((current) => switchMode(current, mode)),
    changeSchemeReps: (reps: number) => setDraft((current) => changeSchemeReps(current, reps)),
    changeSetCount: (count: number) => setDraft((current) => changeSetCount(current, count)),
    changeSet: (index: number, change: Partial<LoggedSet>) =>
      setDraft((current) => changeSet(current, index, change)),
    applyTypedCounts: (typed: LogDraft) => setDraft((current) => mergeTypedCounts(current, typed)),
    markLastSetAmrap: (isOn: boolean) => setDraft((current) => markLastSetAmrap(current, isOn)),
    changeNote: (note: string) => setDraft((current) => ({ ...current, note })),
    changeDate: (date: string) => setDraft((current) => ({ ...current, date })),
  };
};
