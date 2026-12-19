import { CommonActions, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';
import { findTableBarKg } from '@/domain/percentTable';
import type { BarKg } from '@/domain/plates';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { chooseBar, getLiftDetails } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The lift in the settings sheet, and its bar (section 3). `pickBar` flips the toggle at
 * once and saves it for this lift; once saved, Lift detail behind the sheet shows it
 * (the sheet stays open, section 7). A failed save flips it back.
 *
 * @param liftDetailKey - The route key of the Lift detail that opened the sheet.
 */
export const useLiftSettings = (liftId: string, liftDetailKey: string) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const {
    value: lift,
    setValue: setLift,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback((database: Database) => getLiftDetails(database, liftId), [liftId]),
  );
  const barKg =
    lift && findTableBarKg(lift.currentOneRepMax?.kg ?? null, lift.equipment, lift.chosenBarKg);

  const pickBar = async (picked: BarKg) => {
    const previousBarKg = lift?.chosenBarKg ?? null;
    setLift((current) => current && { ...current, chosenBarKg: picked });
    try {
      await chooseBar(db, liftId, picked);
    } catch {
      setLift((current) => current && { ...current, chosenBarKg: previousBarKg });
      showWriteFailure();
      return;
    }
    navigation.dispatch({
      ...CommonActions.setParams({ chosenBarKg: picked }),
      source: liftDetailKey,
    });
  };

  return { lift, barKg: barKg ?? null, pickBar, hasFailed, retry };
};
