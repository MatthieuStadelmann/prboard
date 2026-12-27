import { CommonActions, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { Lift } from '@/db/liftsRepository';
import { useDatabase } from '@/db/useDatabase';
import { saveEditedLog, saveNewLog } from '@/services/logService';
import { saveBodyweight } from '@/services/profileService';
import type { Log } from '@/domain/logs';
import { showWriteFailure } from '@/utils/showWriteFailure';
import { buildSheetAfterSave } from '../utils/buildSheetAfterSave';
import { buildStateAfterSave } from '../utils/buildStateAfterSave';

/**
 * "Save session": saves the new log or the edit, then closes onto the lift, which opens
 * Sessions on the saved log (section 7), with the sheet the save brings over it, if any.
 */
export const useSaveLog = ({
  lift,
  logId,
  leave,
}: {
  /** The sheets name the lift; the PR sheet draws the new 1RM on its bar. */
  lift: Pick<Lift, 'id' | 'key' | 'equipment' | 'chosenBarKg'>;
  /** Set when editing a saved log. */
  logId: string | undefined;
  leave: (exit: () => void) => void;
}) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (
    { date, note, sets, percent }: Pick<Log, 'date' | 'note' | 'sets' | 'percent'>,
    /** Typed with a first pull-up log: saved first, the PR check needs it. */
    bodyweightKg: number | null,
  ) => {
    setIsSaving(true);
    try {
      if (bodyweightKg !== null) await saveBodyweight(db, bodyweightKg);
      const saved = logId
        ? await saveEditedLog(db, logId, { date, note, sets, percent })
        : await saveNewLog(db, { liftId: lift.id, date, note, sets, percent });
      const sheet = buildSheetAfterSave(saved, lift, Date.now());
      leave(() =>
        navigation.dispatch((state) =>
          CommonActions.reset(buildStateAfterSave(state, saved.log.id, sheet)),
        ),
      );
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };

  return { save, isSaving };
};
