import { CommonActions, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';
import { findTableBarKg } from '@/domain/percentTable';
import type { BarKg } from '@/domain/plates';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { chooseBar, getLiftDetails, hideLift, showLift } from '@/services/liftService';
import { saveBodyweight } from '@/services/profileService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The lift in the settings sheet: its bar (section 3) and whether it's on the Lifts list
 * (section 7). Both picks flip their toggle at once and save it, the sheet staying open;
 * a failed save flips it back. A saved bar shows on Lift detail behind the sheet; a
 * hidden lift leaves the Lifts list, which reads it again on the way back.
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

  const pickShown = async (isShown: boolean) => {
    if (!lift || lift.isHidden === !isShown) return;
    setLift((current) => current && { ...current, isHidden: !isShown });
    try {
      await (isShown ? showLift(db, liftId) : hideLift(db, liftId));
    } catch {
      setLift((current) => current && { ...current, isHidden: isShown });
      showWriteFailure();
    }
  };

  const changeBodyweight = async (kg: number | null) => {
    try {
      await saveBodyweight(db, kg);
    } catch {
      showWriteFailure();
    }
  };

  return { lift, barKg: barKg ?? null, pickBar, pickShown, changeBodyweight, hasFailed, retry };
};
