import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listRecentLogs } from '@/services/logService';

const LAST_SESSIONS_COUNT = 3;

/** The lift's 3 newest logs, re-read when Log session closes (section 7). */
export const useLastSessions = (liftId: string) => {
  const {
    value: logs,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback(
      (database: Database) => listRecentLogs(database, liftId, LAST_SESSIONS_COUNT),
      [liftId],
    ),
  );
  return { logs, hasFailed, retry };
};
