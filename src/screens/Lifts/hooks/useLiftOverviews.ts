import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { toCalendarDay } from '@/domain/dates';
import { sortByName } from '@/domain/lifts';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listGroupsWithHiddenLifts, listLiftOverviews } from '@/services/liftService';
import { strings } from '@/strings';

/**
 * The Lifts list, read again each time the screen comes back into view (after Add lift,
 * a new 1RM or a log), so the 1RMs and last-lifted days are never stale. Sorted A to Z by
 * the names shown (section 7).
 *
 * @returns `lifts`: `null` while the first read runs. `overviews` the rows,
 *   `groupsWithHiddenLifts` the tabs that end on "+ Add lift", `today` the day it was read
 *   on (a last-lifted day from another year shows its year). `retry` also re-reads after a
 *   hide on this screen.
 */
export const useLiftOverviews = () => {
  // Today is read on each focus, so a date from last year gets its year on 1 January even
  // if the app stayed open overnight.
  const readLifts = useCallback(async (db: Database) => {
    const [overviews, groupsWithHiddenLifts] = await Promise.all([
      listLiftOverviews(db),
      listGroupsWithHiddenLifts(db),
    ]);
    return {
      overviews: sortByName(overviews, (key) => strings.lifts.names[key]),
      groupsWithHiddenLifts,
      today: toCalendarDay(new Date()),
    };
  }, []);
  const { value: lifts, hasFailed, retry } = useReadOnFocus(readLifts);
  return { lifts, hasFailed, retry };
};
