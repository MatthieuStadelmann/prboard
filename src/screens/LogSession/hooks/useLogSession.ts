import { useState } from 'react';
import { toCalendarDay } from '@/domain/dates';
import type { Log } from '@/domain/logs';
import { resolveBarKg } from '@/domain/percentTable';
import { formatLoadWithUnit } from '@/format';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { createLogDraft, draftFromLog, PercentBase, pickPercentToSave } from '../utils/logDraft';
import { useDeleteLog } from './useDeleteLog';
import { useDiscardGuard } from './useDiscardGuard';
import { useFillWeight } from './useFillWeight';
import { useLogDraft } from './useLogDraft';
import { useSaveLog } from './useSaveLog';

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
 * log when editing), the typed kg box, the line under the scheme, and Save / Delete
 * behind the "Discard this log?" guard.
 */
export const useLogSession = (lift: LiftDetails, log: Log | null) => {
  const [today] = useState(() => toCalendarDay(new Date()));
  const percentBase = findPercentBase(lift);
  const { equipment } = lift;
  const editor = useLogDraft(
    log
      ? draftFromLog(log, percentBase)
      : createLogDraft({ today, percentBase, equipment, emptyBarKg: lift.chosenBarKg ?? 20 }),
    percentBase,
  );
  const { draft } = editor;
  const fillWeight = useFillWeight({
    fillKg: draft.fillKg,
    equipment,
    onChange: editor.changeFillKg,
  });

  const { leave } = useDiscardGuard(editor.isChanged);
  const { save, isSaving } = useSaveLog({ liftId: lift.id, logId: log?.id, equipment, leave });
  const { confirmDelete } = useDeleteLog({ logId: log?.id, equipment, leave });

  const summary = fillWeight.error
    ? strings.typedWeight[fillWeight.error]
    : percentBase
      ? copy.summary(
          draft.sets.length,
          draft.reps,
          draft.percent,
          formatLoadWithUnit(percentBase.oneRepMaxKg, equipment),
          formatLoadWithUnit(draft.fillKg, equipment),
        )
      : copy.summaryNoOneRepMax;

  return {
    today,
    editor,
    fillWeight,
    hasOneRepMax: percentBase !== null,
    summary,
    /** Save straight from the kg box's number pad: a refused weight stops it. */
    save: () => {
      if (fillWeight.settle()) {
        save({ ...draft, percent: pickPercentToSave(draft, percentBase, log?.percent ?? null) });
      }
    },
    canSave: draft.sets.length > 0 && !isSaving,
    confirmDelete,
  };
};
