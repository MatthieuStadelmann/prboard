import { useState } from 'react';
import { Keyboard } from 'react-native';
import { toCalendarDay } from '@/domain/dates';
import type { Log } from '@/domain/logs';
import { findPercentBase } from '@/domain/percentTable';
import { formatLoadWithUnit } from '@/format';
import { useTypedBodyweight } from '@/hooks/useTypedBodyweight';
import type { LiftDetails } from '@/services/liftService';
import {
  canSaveDraft,
  createLogDraft,
  draftFromLog,
  pickPercentToSave,
  WeightMode,
} from '../utils/logDraft';
import { useDeleteLog } from './useDeleteLog';
import { useDiscardGuard } from './useDiscardGuard';
import { useFillWeight } from './useFillWeight';
import { useLogDraft } from './useLogDraft';
import { useSaveLog } from './useSaveLog';
import { useSetWeights } from './useSetWeights';

/**
 * Log session's controller: the draft (pre-filled from the scheme, or from the saved
 * log when editing), "%" or kg, the typed kg box and set weights, and
 * Save / Delete behind the "Discard this log?" guard.
 */
export const useLogSession = (
  lift: LiftDetails,
  log: Log | null,
  startsWithAmrap: boolean,
  /** The day picked in the iOS calendar sheet, handed back as a route param. */
  pickedDay: string | undefined,
) => {
  const [today] = useState(() => toCalendarDay(new Date()));
  const percentBase = findPercentBase({ ...lift, oneRepMaxKg: lift.currentOneRepMax?.kg ?? null });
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
  const isKg = draft.mode === 'kg';
  const typedBodyweight = useTypedBodyweight(null);
  const asksBodyweight = equipment === 'bodyweight' && lift.bodyweightKg === null;

  const { leave } = useDiscardGuard(editor.isChanged);
  const { save, isSaving } = useSaveLog({ lift, logId: log?.id, leave });
  const { confirmDelete } = useDeleteLog({ logId: log?.id, leave });

  return {
    today,
    editor,
    fillWeight,
    setWeights,
    /** Asked with a pull-up log until it's known (section 4); `null` = not asked. */
    bodyweight: asksBodyweight ? typedBodyweight : null,
    /** "140 kg"; `null` with no 1RM, so no % and no "% | kg" switch. */
    currentOneRepMax: percentBase && formatLoadWithUnit(percentBase.oneRepMaxKg),
    showsPercent: percentBase !== null && !isKg,
    switchMode: (mode: WeightMode) => {
      if (mode === 'kg') fillWeight.show(draft.fillKg);
      editor.switchMode(mode);
    },
    changePercent: (percent: number) => {
      setWeights.forgetTyping();
      editor.changePercent(percent);
    },
    /**
     * Save straight from a number pad: a refused weight stops it (each is checked). The
     * pad closes either way, so the next digit typed doesn't land after the 90 a refused
     * 500 went back to.
     */
    save: () => {
      Keyboard.dismiss();
      const isFillOk = isKg ? fillWeight.settle() : true;
      const areSetsOk = setWeights.settleAll();
      const isBodyweightOk = asksBodyweight ? typedBodyweight.settle() : true;
      if (isFillOk && areSetsOk && isBodyweightOk) {
        save(
          { ...draft, percent: pickPercentToSave(draft, percentBase, log?.percent ?? null) },
          asksBodyweight ? typedBodyweight.bodyweightKg : null,
        );
      }
    },
    canSave:
      canSaveDraft(draft, { isNewLog: log === null, isChanged: editor.isChanged }) && !isSaving,
    confirmDelete,
  };
};
