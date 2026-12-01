import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';
import type { BarKg } from '@/domain/plates';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { chooseBar, getLiftDetails } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The lift and its current 1RM, re-read when the Set 1RM sheet or Log session closes.
 * `pickBar` flips the bar toggle at once, then saves it for this lift (section 3); a
 * failed save flips it back.
 */
export const useLiftDetails = (liftId: string) => {
  const db = useDatabase();
  const {
    value: lift,
    setValue: setLift,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback((database: Database) => getLiftDetails(database, liftId), [liftId]),
  );

  const pickBar = async (barKg: BarKg) => {
    const previousBarKg = lift?.chosenBarKg ?? null;
    setLift((current) => current && { ...current, chosenBarKg: barKg });
    try {
      await chooseBar(db, liftId, barKg);
    } catch {
      setLift((current) => current && { ...current, chosenBarKg: previousBarKg });
      showWriteFailure();
    }
  };

  return { lift, pickBar, hasFailed, retry };
};
