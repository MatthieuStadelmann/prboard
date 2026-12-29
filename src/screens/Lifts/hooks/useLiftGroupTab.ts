import { useState } from 'react';
import { LIFT_GROUPS, LiftGroup } from '@/domain/lifts';
import type { LiftOverview } from '@/services/liftService';

/**
 * The Lifts list's tabs (section 7): Strength when the app starts, then the one last picked,
 * back from a lift included. The tabs show only when both groups have a lift.
 */
export const useLiftGroupTab = (overviews: LiftOverview[]) => {
  const [pickedGroup, pickGroup] = useState<LiftGroup>('strength');
  const groups = LIFT_GROUPS.filter((group) => overviews.some((lift) => lift.group === group));
  const group = groups.includes(pickedGroup) ? pickedGroup : 'strength';
  return {
    group,
    pickGroup,
    hasTabs: groups.length > 1,
    liftsInTab: overviews.filter((lift) => lift.group === group),
  };
};
