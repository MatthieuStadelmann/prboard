import { useEffect, useState } from 'react';
import type { Log } from '@/domain/logs';
import { useDatabase } from '@/db/useDatabase';
import { getLiftDetails, LiftDetails } from '@/services/liftService';
import { getLog } from '@/services/logService';

/**
 * What Log session starts from: the lift (its 1RM and bar fill the sets) and, when
 * editing, the saved log. Read once: re-reading on focus would wipe what the user typed.
 *
 * @returns `data`: `null` while reading.
 */
export const useLogSessionData = (liftId: string, logId: string | undefined) => {
  const db = useDatabase();
  const [data, setData] = useState<{ lift: LiftDetails; log: Log | null } | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const read = async () => {
      const lift = await getLiftDetails(db, liftId);
      const log = logId ? await getLog(db, logId) : null;
      if (isCurrent && lift) setData({ lift, log });
    };
    read();
    return () => {
      isCurrent = false;
    };
  }, [db, liftId, logId]);

  return { data };
};
