import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { getLiftDetails } from '@/services/liftService';
import { listRecentLogs } from '@/services/logService';
import { groupLogsByMonth } from '../utils/groupLogsByMonth';

/**
 * The lift and every one of its logs under month headers (section 7), re-read when a
 * log opened from here closes (edited or deleted).
 */
export const useLiftHistory = (liftId: string) => {
  const { value, hasFailed, retry } = useReadOnFocus(
    useCallback(
      async (database: Database) => {
        const [lift, logs] = await Promise.all([
          getLiftDetails(database, liftId),
          listRecentLogs(database, liftId),
        ]);
        return { lift, months: groupLogsByMonth(logs) };
      },
      [liftId],
    ),
  );
  return { lift: value?.lift ?? null, months: value?.months ?? null, hasFailed, retry };
};
