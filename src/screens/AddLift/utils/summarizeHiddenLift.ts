import { formatLoadWithUnit } from '@/format';
import type { HiddenLift } from '@/services/liftService';
import { strings } from '@/strings';

/**
 * What a hidden lift brings back, under its name in Add lift: "110 kg · 9 sessions",
 * "110 kg", "3 sessions". `null` for a lift with neither: the row is just its name.
 */
export const summarizeHiddenLift = ({
  currentOneRepMax,
  equipment,
  logCount,
}: Pick<HiddenLift, 'currentOneRepMax' | 'equipment' | 'logCount'>): string | null => {
  const parts = [
    currentOneRepMax && formatLoadWithUnit(currentOneRepMax.kg, equipment),
    logCount > 0 && strings.lifts.add.sessions(logCount),
  ].filter((part): part is string => !!part);
  return parts.length > 0 ? parts.join(strings.common.separator) : null;
};
