import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { getLiftDetails } from '@/services/liftService';

/** The lift and its current 1RM, re-read when a sheet or Log session closes. */
export const useLiftDetails = (liftId: string) => {
  const {
    value: lift,
    hasFailed,
    retry,
  } = useReadOnFocus(
    useCallback((database: Database) => getLiftDetails(database, liftId), [liftId]),
  );
  return { lift, hasFailed, retry };
};
