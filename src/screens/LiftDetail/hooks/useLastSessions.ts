import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listRecentLogs } from '@/services/logService';

const LAST_SESSIONS_COUNT = 3;

/**
 * The lift's 3 newest logs, re-read when Log session or History closes (section 7).
 * One more is read to know if there are older ones: `hasMore` shows "See all".
 */
export const useLastSessions = (liftId: string) => {
  const {
    value: newestLogs,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback(
      (database: Database) => listRecentLogs(database, liftId, LAST_SESSIONS_COUNT + 1),
      [liftId],
    ),
  );
  return {
    logs: newestLogs && newestLogs.slice(0, LAST_SESSIONS_COUNT),
    hasMore: newestLogs !== null && newestLogs.length > LAST_SESSIONS_COUNT,
    hasFailed,
    retry,
  };
};
