import { useDatabase } from '@/db/useDatabase';
import { hideLift } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Hide from list", from Lift detail or a row of the Lifts list (section 7).
 *
 * @returns `hide` resolves to whether the lift was hidden; a failed save tells the user.
 */
export const useHideLift = () => {
  const db = useDatabase();
  const hide = async (liftId: string): Promise<boolean> => {
    try {
      await hideLift(db, liftId);
      return true;
    } catch {
      showWriteFailure();
      return false;
    }
  };
  return { hide };
};
