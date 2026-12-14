import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { dismissAmrapWarning, getAmrapWarning } from '@/services/amrapService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The "1RM may be too low" warning (section 5), re-read when Set 1RM or Log session
 * closes. `dismiss` hides it at once, then stores it; a failed save brings it back.
 */
export const useAmrapWarning = (liftId: string) => {
  const db = useDatabase();
  const {
    value: warning,
    setValue: setWarning,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback((database: Database) => getAmrapWarning(database, liftId), [liftId]),
  );

  const dismiss = async () => {
    if (!warning) return;
    setWarning(null);
    try {
      await dismissAmrapWarning(db, warning.logId);
    } catch {
      setWarning(warning);
      showWriteFailure();
    }
  };

  return { warning, dismiss, hasFailed, retry };
};
