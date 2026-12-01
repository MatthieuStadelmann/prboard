import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listLiftOverviews } from '@/services/liftService';

/**
 * The Lifts list, read again each time the screen comes back into view (after Edit
 * lifts, a new 1RM or a log), so the order and the 1RMs are never stale.
 *
 * @returns `overviews`: `null` while the first read runs.
 */
export const useLiftOverviews = () => {
  const { value: overviews, hasFailed, retry } = useReadOnFocus(listLiftOverviews);
  return { overviews, hasFailed, retry };
};
