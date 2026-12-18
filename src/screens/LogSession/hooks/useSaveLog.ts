import { CommonActions, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { Lift } from '@/db/liftsRepository';
import { useDatabase } from '@/db/useDatabase';
import { saveEditedLog, saveNewLog } from '@/services/logService';
import type { Log } from '@/domain/logs';
import { showWriteFailure } from '@/utils/showWriteFailure';
import type { AmrapOfferParams } from '@/screens/AmrapOffer/types';
import type { PrOfferParams } from '@/screens/PrOffer/types';
import { buildStateAfterSave } from '../utils/buildStateAfterSave';

/**
 * "Save session": saves the new log or the edit, then shows the PR sheet when the log
 * beat the 1RM, or the AMRAP sheet when its AMRAP says the 1RM may be too low (one sheet
 * per save, the PR wins; section 5), over the lift, which opens Sessions on the saved
 * log (section 7).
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
      // A sheet opens over the lift, so closing it lands there too; Lift detail opens
      // Sessions on the saved log (section 7).
      const sheet =
        prOffer !== null
          ? {
              key: `PrOffer-${log.id}-${Date.now()}`,
              name: 'PrOffer',
              params: {
                log: { id: log.id, liftId: log.liftId, date: log.date },
                offer: prOffer,
                liftKey: lift.key,
                equipment: lift.equipment,
                chosenBarKg: lift.chosenBarKg,
                previousKg: comparedOneRepMaxKg,
              } satisfies PrOfferParams,
            }
          : amrapOffer !== null
            ? {
                key: `AmrapOffer-${log.id}-${Date.now()}`,
                name: 'AmrapOffer',
                params: {
                  log: { id: log.id, liftId: log.liftId, date: log.date },
                  offer: amrapOffer,
                  liftKey: lift.key,
                  equipment: lift.equipment,
                } satisfies AmrapOfferParams,
              }
            : undefined;
      leave(() =>
        navigation.dispatch((state) =>
          CommonActions.reset(buildStateAfterSave(state, log.id, sheet)),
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
