import { useCallback, useMemo } from 'react';
import type { Database } from '@/db/database';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listLiftSessions } from '@/services/logService';
import { groupLogsByMonth } from '../utils/groupLogsByMonth';

/**
 * Every log of the lift under month headers, for the Sessions tab (section 7), re-read
 * when a log opened from it closes (saved, edited or deleted).
 */
export const useLiftSessions = (liftId: string) => {
  const {
    value: logs,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback((database: Database) => listLiftSessions(database, liftId), [liftId]),
  );
  const months = useMemo(() => logs && groupLogsByMonth(logs), [logs]);
  return { months, logCount: logs?.length ?? 0, hasFailed, retry };
};
