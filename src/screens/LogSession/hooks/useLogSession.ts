import { useState } from 'react';
import { Keyboard } from 'react-native';
import { toCalendarDay } from '@/domain/dates';
import type { Log, LoggedSet } from '@/domain/logs';
import { resolveBarKg } from '@/domain/percentTable';
import { formatLoadWithUnit } from '@/format';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import {
  canSaveDraft,
  createLogDraft,
  draftFromLog,
  PercentBase,
  pickPercentToSave,
  WeightMode,
} from '../utils/logDraft';
import type { TypedCountField } from '../utils/typedCount';
import { useDeleteLog } from './useDeleteLog';
import { useDiscardGuard } from './useDiscardGuard';
import { useFillWeight } from './useFillWeight';
import { useLogDraft } from './useLogDraft';
import { useSaveLog } from './useSaveLog';
import { useSetWeights } from './useSetWeights';
import { useTypedCounts } from './useTypedCounts';

const copy = strings.logSession;

/** The 1RM and bar the % works from; pull-ups have no bar, a lift with no 1RM no %. */
const findPercentBase = (lift: LiftDetails): PercentBase =>
  lift.currentOneRepMax && {
    oneRepMaxKg: lift.currentOneRepMax.kg,
    barKg:
      lift.equipment === 'barbell'
        ? resolveBarKg(lift.currentOneRepMax.kg, lift.chosenBarKg)
        : null,
  };

/**
 * Log session's controller: the draft (pre-filled from the scheme, or from the saved
 * log when editing), "%" or kg, the typed kg box, set weights and counts, the line under
 * the scheme, and Save / Delete behind the "Discard this log?" guard.
 */
export const useLogSession = (
  lift: LiftDetails,
  log: Log | null,
  startsWithAmrap: boolean,
  /** The day picked in the iOS calendar sheet, handed back as a route param. */
  pickedDay: string | undefined,
) => {
  const [today] = useState(() => toCalendarDay(new Date()));
  const percentBase = findPercentBase(lift);
  const { equipment } = lift;
  const editor = useLogDraft(
    log
      ? draftFromLog(log, percentBase)
      : createLogDraft({
          today,
          percentBase,
          equipment,
          emptyBarKg: lift.chosenBarKg ?? 20,
          startsWithAmrap,
        }),
    percentBase,
  );
  const { draft } = editor;
  // A new day from the calendar sheet goes into the draft once, when it arrives (set
  // during render, React's pattern for state that follows a prop: no effect).
  const [appliedDay, setAppliedDay] = useState(pickedDay);
  if (pickedDay !== appliedDay) {
    setAppliedDay(pickedDay);
    if (pickedDay) editor.changeDate(pickedDay);
  }
  const setWeights = useSetWeights({ sets: draft.sets, equipment, onChange: editor.changeSet });
  // Refilling every set replaces whatever set weight was being typed.
  const fillWeight = useFillWeight({
    fillKg: draft.fillKg,
    equipment,
    onChange: (kg) => {
      setWeights.forgetTyping();
      editor.changeFillKg(kg);
    },
  });
  const typedCounts = useTypedCounts({
    draft,
    percentBase,
    onChange: editor.applyTypedCounts,
  });
  const isKg = draft.mode === 'kg';

  const { leave } = useDiscardGuard(editor.isChanged);
  const { save, isSaving } = useSaveLog({ lift, logId: log?.id, leave });
  const { confirmDelete } = useDeleteLog({ logId: log?.id, equipment, leave });

  // "77% of 140 kg": the sets already show the weight; in kg there's nothing to add.
  const summary =
    percentBase && !isKg
      ? copy.summary(draft.percent, formatLoadWithUnit(percentBase.oneRepMaxKg, equipment))
      : null;

  return {
    today,
    editor,
    fillWeight: {
      ...fillWeight,
      changeText: (text: string) => {
        typedCounts.forgetTyping();
        fillWeight.changeText(text);
      },
    },
    setWeights,
    typedCounts: {
      ...typedCounts,
      changeText: (field: TypedCountField, text: string) => {
        if (field === 'percent') setWeights.forgetTyping();
        typedCounts.changeText(field, text);
      },
    },
    /** The "% | kg" switch: only a lift with a 1RM has a %. */
    canSwitchMode: percentBase !== null,
    showsPercent: percentBase !== null && !isKg,
    switchMode: (mode: WeightMode) => {
      typedCounts.forgetTyping();
      if (mode === 'kg') fillWeight.show(draft.fillKg);
      editor.switchMode(mode);
    },
    changePercent: (percent: number) => {
      typedCounts.forgetTyping();
      setWeights.forgetTyping();
      editor.changePercent(percent);
    },
    changeSetCount: (count: number) => {
      typedCounts.forgetTyping();
      editor.changeSetCount(count);
    },
    changeSchemeReps: (reps: number) => {
      typedCounts.forgetTyping();
      editor.changeSchemeReps(reps);
    },
    changeSet: (index: number, change: Partial<LoggedSet>) => {
      typedCounts.forgetTyping();
      setWeights.forgetTypingAt(index);
      editor.changeSet(index, change);
    },
    markLastSetAmrap: (isOn: boolean) => {
      typedCounts.forgetTyping();
      editor.markLastSetAmrap(isOn);
    },
    summary,
    /**
     * Save straight from a number pad: a refused number stops it (all are checked). The
     * pad closes either way, so the next digit typed doesn't land after the 90 a refused
     * 500 went back to.
     */
    save: () => {
      Keyboard.dismiss();
      const isFillOk = isKg ? fillWeight.settle() : true;
      const areSetsOk = setWeights.settleAll();
      const isCountOk = typedCounts.settle();
      if (isFillOk && areSetsOk && isCountOk) {
        save({ ...draft, percent: pickPercentToSave(draft, percentBase, log?.percent ?? null) });
      }
    },
    canSave:
      canSaveDraft(draft, {
        isNewLog: log === null,
        isChanged: editor.isChanged || typedCounts.isTypingRefused,
      }) && !isSaving,
    confirmDelete,
  };
};
