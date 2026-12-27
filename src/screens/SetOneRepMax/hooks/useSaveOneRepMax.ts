import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { toCalendarDay } from '@/domain/dates';
import type { OneRepMax } from '@/domain/oneRepMax';
import { useDatabase } from '@/db/useDatabase';
import { saveTypedOneRepMax } from '@/services/liftService';
import { saveBodyweight } from '@/services/profileService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * Saves the 1RM as the lift's current one, dated today (the history keeps the old
 * one), with the bodyweight it was estimated from on pull-ups, then closes the sheet.
 */
export const useSaveOneRepMax = (liftId: string) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (oneRepMax: OneRepMax, bodyweightKg: number | null) => {
    setIsSaving(true);
    try {
      if (bodyweightKg !== null) await saveBodyweight(db, bodyweightKg);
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
