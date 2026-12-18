import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { useDatabase } from '@/db/useDatabase';
import { dismissAmrapWarning, saveAmrapEstimate } from '@/services/amrapService';
import { showWriteFailure } from '@/utils/showWriteFailure';
import type { AmrapOfferParams } from '../types';

/**
 * The AMRAP sheet's two answers: Save adds the estimate as the 1RM and closes the sheet;
 * closing it any other way (scrim, swipe, back) dismisses that AMRAP, so the sheet comes
 * once per AMRAP (section 5).
 */
export const useAnswerAmrapOffer = (log: AmrapOfferParams['log']) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);
  const hasSaved = useRef(false);

  // The sheet leaves the stack however it closes: unmounting is the one place to catch it.
  useEffect(
    () => () => {
      if (hasSaved.current) return;
      // Nothing to show if it fails: the sheet is already gone.
      dismissAmrapWarning(db, log.id).catch(() => undefined);
    },
    [db, log.id],
  );

  const save = async (kg: number) => {
    setIsSaving(true);
    try {
      await saveAmrapEstimate(db, log, kg);
      hasSaved.current = true;
      navigation.goBack();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };

  return { save, isSaving };
};
