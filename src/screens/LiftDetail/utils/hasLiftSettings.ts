import type { BarKg } from '@/domain/plates';

/**
 * Whether the lift settings sheet has anything in it (section 7): a bar to pick, or the
 * lift can be hidden. The last lift on the list can't be, so with no bar there's no "…".
 */
export const hasLiftSettings = ({
  barKg,
  isLastOnList,
}: {
  barKg: BarKg | null;
  isLastOnList: boolean;
}): boolean => barKg !== null || !isLastOnList;
