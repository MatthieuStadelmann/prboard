import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { useDatabase } from '@/db/useDatabase';
import { acceptPrOffer } from '@/services/logService';
import { showWriteFailure } from '@/utils/showWriteFailure';
import type { PrOfferParams } from '../types';

/** "Yes": adds the offered 1RM, linked to the log, then closes the sheet. */
export const useAcceptPrOffer = ({ log, offer }: Pick<PrOfferParams, 'log' | 'offer'>) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [isSaving, setIsSaving] = useState(false);
  const accept = async () => {
    setIsSaving(true);
    try {
      await acceptPrOffer(db, log, offer);
      navigation.goBack();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };
  return { accept, isSaving };
};
