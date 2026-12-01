import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { useDatabase } from '@/db/useDatabase';
import { LiftOverview, listLiftOverviews } from '@/services/liftService';

/**
 * The Lifts list, read again each time the screen comes back into view (after Edit
 * lifts, a new 1RM or a log), so the order and the 1RMs are never stale.
 *
 * @returns `overviews`: `null` while the first read runs.
 */
export const useLiftOverviews = () => {
  const db = useDatabase();
  const [overviews, setOverviews] = useState<LiftOverview[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      listLiftOverviews(db).then((loaded) => {
        if (isCurrent) setOverviews(loaded);
      });
      return () => {
        isCurrent = false;
      };
    }, [db]),
  );

  return { overviews };
};
