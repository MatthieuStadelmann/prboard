import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { toCalendarDay } from '@/domain/dates';
import type { OneRepMax } from '@/domain/oneRepMax';
import { useDatabase } from '@/db/useDatabase';
import { saveTypedOneRepMax } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * Saves the 1RM as the lift's current one, dated today (the history keeps the old
 * one), then closes the sheet.
 */
export const useSaveOneRepMax = (liftId: string) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (oneRepMax: OneRepMax) => {
    setIsSaving(true);
    try {
      await saveTypedOneRepMax(db, liftId, oneRepMax, toCalendarDay(new Date()));
      navigation.goBack();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };

  return { save, isSaving };
};
