import { StackActions, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { Lift } from '@/db/liftsRepository';
import { useDatabase } from '@/db/useDatabase';
import { saveEditedLog, saveNewLog } from '@/services/logService';
import type { Log } from '@/domain/logs';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Save session": saves the new log or the edit, then shows the PR sheet when the log
 * beat the 1RM, or the AMRAP sheet when its AMRAP says the 1RM may be too low (one sheet
 * per save, the PR wins; section 5), or goes back to the lift.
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

  const save = async ({
    date,
    note,
    sets,
    percent,
  }: Pick<Log, 'date' | 'note' | 'sets' | 'percent'>) => {
    setIsSaving(true);
    try {
      const { log, prOffer, amrapOffer, comparedOneRepMaxKg } = logId
        ? await saveEditedLog(db, logId, { date, note, sets, percent })
        : await saveNewLog(db, { liftId: lift.id, date, note, sets, percent });
      leave(() => {
        // A sheet takes Log session's place, so closing it lands on the lift.
        if (!prOffer && amrapOffer) {
          return navigation.dispatch(
            StackActions.replace('AmrapOffer', {
              log: { id: log.id, liftId: log.liftId, date: log.date },
              offer: amrapOffer,
              liftKey: lift.key,
              equipment: lift.equipment,
            }),
          );
        }
        if (!prOffer) return navigation.goBack();
        navigation.dispatch(
          StackActions.replace('PrOffer', {
            log: { id: log.id, liftId: log.liftId, date: log.date },
            offer: prOffer,
            liftKey: lift.key,
            equipment: lift.equipment,
            chosenBarKg: lift.chosenBarKg,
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
