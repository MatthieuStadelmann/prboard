import { useEffect, useState } from 'react';
import type { Log } from '@/domain/logs';
import { useDatabase } from '@/db/useDatabase';
import { LiftDetails, getLiftDetails } from '@/services/liftService';
import { getLog } from '@/services/logService';

/**
 * What Log session starts from: the lift (its 1RM and bar fill the sets) and, when
 * editing, the saved log. Read once: re-reading on focus would wipe what the user typed.
 *
 * @returns `data`: `null` while reading. `hasFailed` and `retry` for the "Couldn't
 *   read" screen (also when the lift or the log is gone).
 */
export const useLogSessionData = (liftId: string, logId: string | undefined) => {
  const db = useDatabase();
  const [data, setData] = useState<{ lift: LiftDetails; log: Log | null } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const read = async () => {
      const lift = await getLiftDetails(db, liftId);
      const log = logId ? await getLog(db, logId) : null;
      if (logId && !log) throw new Error(`No log ${logId}`);
      return { lift, log };
    };
    read().then(
      (loaded) => {
        if (isCurrent) setData(loaded);
      },
      () => {
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [db, liftId, logId, attempt]);

  return {
    data,
    hasFailed,
    retry: () => {
      setHasFailed(false);
      setAttempt((count) => count + 1);
    },
  };
};
