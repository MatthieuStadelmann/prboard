import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { LiftKey } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { updateVisibleLifts } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/** Saves the ticks: unticked lifts are hidden, never deleted (section 7). */
export const useSaveVisibleLifts = () => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);
  const save = async (visibleKeys: LiftKey[]) => {
    setIsSaving(true);
    try {
      await updateVisibleLifts(db, visibleKeys);
      navigation.goBack();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };
  return { save, isSaving };
};
