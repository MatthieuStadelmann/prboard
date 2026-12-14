// Rules: docs/requirements.md, section 5 ("An AMRAP is a 1RM signal").
import type { Equipment } from './lifts';
import type { LoggedSet } from './logs';
import { calculateOneRepMax, EPLEY_MAX_REPS } from './oneRepMax';

/** The warning shows from this far above the 1RM: 3 %. */
const WARNING_MARGIN_PERCENT = 3;

type WeightAndReps = Pick<LoggedSet, 'weightKg' | 'reps'>;

/**
 * An AMRAP as Epley reads it: 9 reps or more count as 8 (you did 10, so you did 8),
 * since Epley isn't trusted past 8. The warning and the Set 1RM sheet's Change both
 * use it.
 *
 * @example
 * capRepsForEstimate({ weightKg: 120, reps: 10 }) // { weightKg: 120, reps: 8 }
 */
export const capRepsForEstimate = (set: WeightAndReps): WeightAndReps => ({
  weightKg: set.weightKg,
  reps: Math.min(set.reps, EPLEY_MAX_REPS),
});

/**
 * Whether an AMRAP says the 1RM may be too low: its estimate, counting at most 8 reps,
 * is at least 3 % above the 1RM. A pull-up AMRAP at +0 never warns: Epley on +0 is 0.
 *
 * @example
 * warnsOneRepMaxTooLow({ weightKg: 120, reps: 7 }, 140, 'barbell') // true (148, +5.7 %)
 * warnsOneRepMaxTooLow({ weightKg: 120, reps: 6 }, 140, 'barbell') // false (144, +2.9 %)
 */
export const warnsOneRepMaxTooLow = (
  amrap: WeightAndReps,
  oneRepMaxKg: number,
  equipment: Equipment,
): boolean => {
  if (equipment === 'bodyweight' && amrap.weightKg === 0) return false;
  const counted = capRepsForEstimate(amrap);
  // Reps capped at 8, so Epley always answers.
  const estimate = calculateOneRepMax(counted.weightKg, counted.reps, equipment)!;
  // In whole numbers: 144.2 isn't exact in floating point.
  return estimate.kg * 100 >= oneRepMaxKg * (100 + WARNING_MARGIN_PERCENT);
};
