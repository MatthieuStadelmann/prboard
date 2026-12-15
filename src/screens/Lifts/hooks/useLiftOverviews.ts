import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { toCalendarDay } from '@/domain/dates';
import { sortByName } from '@/domain/lifts';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { hasHiddenLifts, listLiftOverviews } from '@/services/liftService';
import { strings } from '@/strings';

/**
 * The Lifts list, read again each time the screen comes back into view (after Add lift,
 * a new 1RM or a log), so the 1RMs and what's new are never stale. Sorted A to Z by the
 * names shown (section 7).
 *
 * @returns `lifts`: `null` while the first read runs. `overviews` the rows,
 *   `hasHiddenLifts` whether the "+ Add lift" row shows. `retry` also re-reads after a
 *   hide on this screen.
 */
export const useLiftOverviews = () => {
  // Today is read on each focus, so a record stops being new on its 15th day even if
  // the app stayed open overnight.
  const readLifts = useCallback(async (db: Database) => {
    const [overviews, hasHidden] = await Promise.all([
      listLiftOverviews(db, toCalendarDay(new Date())),
      hasHiddenLifts(db),
    ]);
    return {
      overviews: sortByName(overviews, (key) => strings.lifts.names[key]),
      hasHiddenLifts: hasHidden,
    };
  }, []);
  const { value: lifts, hasFailed, retry } = useReadOnFocus(readLifts);
  return { lifts, hasFailed, retry };
};
