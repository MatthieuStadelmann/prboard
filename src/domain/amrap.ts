// Rules: docs/requirements.md, section 5 ("An AMRAP is a 1RM signal", "The warning is a sheet").
import { isBodyweightOnly, type Equipment } from './lifts';
import type { WeightAndReps } from './logs';
import { calculateOneRepMax, EPLEY_MAX_REPS } from './oneRepMax';
import { MAX_LOAD_KG } from './plates';

/** The warning shows from this far above the 1RM: 3 %. */
const WARNING_MARGIN_PERCENT = 3;

/** The AMRAP sheet's stepper moves the estimate by this much, as on Set 1RM. */
export const AMRAP_ESTIMATE_STEP_KG = 0.5;

/** What the AMRAP sheet offers after a save: "Your 1RM may be too low", and its estimate. */
export type AmrapOffer = {
  /** The AMRAP as logged: 120 × 10 stays 10 here, the estimate counts 8. */
  set: WeightAndReps;
  /** Epley on the AMRAP, at most 8 reps: what the stepper starts at. */
  estimateKg: number;
  /** The 1RM it was checked against: "Was 140 kg", and the stepper's floor. */
  currentKg: number;
  /** 9 reps or more, counted as 8: the sheet says so. */
  isRepsCapped: boolean;
};

/**
 * An AMRAP as Epley reads it: 9 reps or more count as 8 (you did 10, so you did 8),
 * since Epley isn't trusted past 8. The warning and the AMRAP sheet's estimate use it.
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
  if (isBodyweightOnly(amrap.weightKg, equipment)) return false;
  // In whole numbers: 144.2 isn't exact in floating point.
  return estimateFromAmrap(amrap, equipment) * 100 >= oneRepMaxKg * (100 + WARNING_MARGIN_PERCENT);
};

/** Epley on an AMRAP, counting at most 8 reps: 120 × 10 → 152 (as 120 × 8). */
const estimateFromAmrap = (amrap: WeightAndReps, equipment: Equipment): number => {
  const counted = capRepsForEstimate(amrap);
  // Reps capped at 8, so Epley always answers.
  return calculateOneRepMax(counted.weightKg, counted.reps, equipment)!.kg;
};

/**
 * The lowest the AMRAP sheet's stepper goes: one step above the 1RM. Lower would say the
 * 1RM is too high, which isn't the sheet's question.
 */
export const findAmrapEstimateFloorKg = (currentKg: number): number =>
  Math.min(currentKg + AMRAP_ESTIMATE_STEP_KG, MAX_LOAD_KG);

/**
 * The AMRAP sheet for an AMRAP checked against the 1RM, or `null` when it doesn't warn.
 *
 * @example
 * buildAmrapOffer({ weightKg: 120, reps: 10 }, 140, 'barbell')
 * // { set: { weightKg: 120, reps: 10 }, estimateKg: 152, currentKg: 140, isRepsCapped: true }
 */
export const buildAmrapOffer = (
  amrap: WeightAndReps,
  currentKg: number,
  equipment: Equipment,
): AmrapOffer | null =>
  warnsOneRepMaxTooLow(amrap, currentKg, equipment)
    ? {
        set: amrap,
        estimateKg: Math.max(
          estimateFromAmrap(amrap, equipment),
          findAmrapEstimateFloorKg(currentKg),
        ),
        currentKg,
        isRepsCapped: amrap.reps > EPLEY_MAX_REPS,
      }
    : null;
