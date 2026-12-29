import { useDatabase } from '@/db/useDatabase';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { readShowsOlympicLifts, saveShowsOlympicLifts } from '@/services/profileService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Olympic lifts: Yes | No" (section 7). The pill flips at once and saves, the sheet
 * staying open; a failed save flips it back. The Lifts list reads it when the sheet closes.
 *
 * @returns `showsOlympicLifts`: `null` while it's read.
 */
export const useOlympicLiftsSetting = () => {
  const db = useDatabase();
  const { value, setValue, hasFailed, retry } = useReadOnFocus(readShowsOlympicLifts);

  const pickShowsOlympicLifts = async (isShown: boolean) => {
    if (isShown === value) return;
    setValue(isShown);
    try {
      await saveShowsOlympicLifts(db, isShown);
    } catch {
      setValue(!isShown);
      showWriteFailure();
    }
  };

  return { showsOlympicLifts: value, pickShowsOlympicLifts, hasFailed, retry };
};
