import { StackActions, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { Equipment } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { saveEditedLog, saveNewLog } from '@/services/logService';
import type { Log } from '@/domain/logs';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Save session": saves the new log or the edit, then shows the PR sheet when the log
 * beat the 1RM (section 5), or goes back to the lift.
 */
export const useSaveLog = ({
  liftId,
  logId,
  equipment,
  leave,
}: {
  liftId: string;
  /** Set when editing a saved log. */
  logId: string | undefined;
  equipment: Equipment;
  leave: (exit: () => void) => void;
}) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);

  const save = async ({
    date,
    note,
    sets,
    percent,
  }: Pick<Log, 'date' | 'note' | 'sets' | 'percent'>) => {
    setIsSaving(true);
    try {
      const { log, prOffer, comparedOneRepMaxKg } = logId
        ? await saveEditedLog(db, logId, { date, note, sets, percent })
        : await saveNewLog(db, { liftId, date, note, sets, percent });
      leave(() => {
        if (!prOffer) return navigation.goBack();
        // The sheet takes Log session's place, so closing it lands on the lift.
        navigation.dispatch(
          StackActions.replace('PrOffer', {
            log: { id: log.id, liftId: log.liftId, date: log.date },
            offer: prOffer,
            equipment,
            previousKg: comparedOneRepMaxKg,
          }),
        );
      });
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };

  return { save, isSaving };
};
