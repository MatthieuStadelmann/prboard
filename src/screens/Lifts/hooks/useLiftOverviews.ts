import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { toCalendarDay } from '@/domain/dates';
import { sortByName } from '@/domain/lifts';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listLiftOverviews } from '@/services/liftService';
import { strings } from '@/strings';

/**
 * The Lifts list, read again each time the screen comes back into view (after Edit
 * lifts, a new 1RM or a log), so the 1RMs and what's new are never stale. Sorted A to Z
 * by the names shown (section 7).
 *
 * @returns `overviews`: `null` while the first read runs.
 */
export const useLiftOverviews = () => {
  // Today is read on each focus, so a record stops being new on its 15th day even if
  // the app stayed open overnight.
  const readOverviews = useCallback(
    async (db: Database) =>
      sortByName(
        await listLiftOverviews(db, toCalendarDay(new Date())),
        (key) => strings.lifts.names[key],
      ),
    [],
  );
  const { value: overviews, hasFailed, retry } = useReadOnFocus(readOverviews);
  return { overviews, hasFailed, retry };
};
