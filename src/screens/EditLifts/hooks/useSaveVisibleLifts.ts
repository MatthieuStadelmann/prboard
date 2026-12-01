import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import type { LiftKey } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { updateVisibleLifts } from '@/services/liftService';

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
    } finally {
      setIsSaving(false);
    }
  };
  return { save, isSaving };
};
