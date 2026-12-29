import type { Equipment } from '@/domain/lifts';
import type { BarKg } from '@/domain/plates';

/**
 * Whether the lift settings sheet has anything in it (section 7): a bar to pick, the
 * bodyweight on pull-ups, or the lift can be hidden. The last lift on the list can't be,
 * so a barbell lift without a 1RM then has no "…".
 */
export const hasLiftSettings = ({
  barKg,
  equipment,
  isLastInGroup,
}: {
  barKg: BarKg | null;
  equipment: Equipment;
  isLastInGroup: boolean;
}): boolean => barKg !== null || equipment === 'bodyweight' || !isLastInGroup;
