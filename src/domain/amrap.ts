// Rules: docs/requirements.md, section 5 ("An AMRAP is a 1RM signal", "The warning is a sheet").
import type { LiftKind } from './lifts';
import type { WeightAndReps } from './logs';
import { calculateOneRepMaxCappingReps } from './oneRepMax';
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
};

/**
 * Whether an AMRAP says the 1RM may be too low: its estimate, counting at most 8 reps,
 * is at least 3 % above the 1RM. On pull-ups the 3 % counts bodyweight + belt, as the
 * estimate does; without a bodyweight there is no estimate and no warning. An Olympic
 * lift has no estimate either, so it never warns.
 *
 * @example
 * warnsOneRepMaxTooLow({ weightKg: 120, reps: 7 }, 140, backSquat, null) // true (148, +5.7 %)
 * warnsOneRepMaxTooLow({ weightKg: 120, reps: 6 }, 140, backSquat, null) // false (144, +2.9 %)
 */
export const warnsOneRepMaxTooLow = (
  amrap: WeightAndReps,
  oneRepMaxKg: number,
  lift: LiftKind,
  bodyweightKg: number | null,
): boolean => {
  const estimateKg = estimateFromAmrap(amrap, lift, bodyweightKg);
  if (estimateKg === null) return false;
  const bodyKg = lift.equipment === 'barbell' ? 0 : (bodyweightKg ?? 0);
  // In whole numbers: 144.2 isn't exact in floating point.
  return (estimateKg + bodyKg) * 100 >= (oneRepMaxKg + bodyKg) * (100 + WARNING_MARGIN_PERCENT);
};

/** Epley on an AMRAP, counting at most 8 reps: 120 × 10 → 152 (as 120 × 8). */
const estimateFromAmrap = (
  amrap: WeightAndReps,
  lift: LiftKind,
  bodyweightKg: number | null,
): number | null =>
  calculateOneRepMaxCappingReps(amrap.weightKg, amrap.reps, lift, bodyweightKg)?.kg ?? null;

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
 * buildAmrapOffer({ weightKg: 120, reps: 10 }, 140, backSquat, null)
 * // { set: { weightKg: 120, reps: 10 }, estimateKg: 152, currentKg: 140 }
 */
export const buildAmrapOffer = (
  amrap: WeightAndReps,
  currentKg: number,
  lift: LiftKind,
  bodyweightKg: number | null,
): AmrapOffer | null => {
  const estimateKg = estimateFromAmrap(amrap, lift, bodyweightKg);
  if (estimateKg === null || !warnsOneRepMaxTooLow(amrap, currentKg, lift, bodyweightKg)) {
    return null;
  }
  return {
    set: amrap,
    estimateKg: Math.max(estimateKg, findAmrapEstimateFloorKg(currentKg)),
    currentKg,
  };
};
