// Rules: docs/requirements.md, section 2.
import { removeFloatNoise } from './numbers';
import { MAX_LOAD_KG } from './plates';

/** A lift's 1RM: tested (1 rep, the weight itself) or estimated (Epley). */
export type OneRepMax = {
  kg: number;
  source: 'tested' | 'estimated';
};

const LIGHTEST_BAR_KG = 15;
const EPLEY_MAX_REPS = 10;

/**
 * Turns a set into a 1RM. One rep is a **tested** 1RM: the weight itself. More reps
 * give an **estimated** 1RM with Epley (`weight × (1 + reps / 30)`), where reps above
 * 10 count as 10 (every formula falls apart past ~10), rounded **down** to 0.5 kg so
 * the guess never flatters. Both are capped at `MAX_LOAD_KG`.
 *
 * The steppers make bad input impossible, so anything else is a bug in our code and
 * throws.
 *
 * @param weightKg - The weight lifted: 15 kg or more on a barbell (the lightest bar),
 *   0 or more for a bodyweight lift (the weight added on the belt, `0` = bodyweight).
 * @param reps - A whole number, 1 or more.
 * @param liftKind - `'barbell'` or `'bodyweight'` (strict pull-ups).
 * @returns The 1RM and whether it was tested or estimated.
 * @throws If `reps` is not a whole number of 1 or more, or `weightKg` is not a number,
 *   below the lightest bar (barbell) or below 0 (bodyweight), or above `MAX_LOAD_KG`.
 * @example
 * calculateOneRepMax(140, 1, 'barbell')  // { kg: 140, source: 'tested' }
 * calculateOneRepMax(101, 5, 'barbell')  // { kg: 117.5, source: 'estimated' } (117.83, down)
 * calculateOneRepMax(100, 15, 'barbell') // { kg: 133, source: 'estimated' } (counted as 10 reps)
 */
export const calculateOneRepMax = (
  weightKg: number,
  reps: number,
  liftKind: 'barbell' | 'bodyweight',
): OneRepMax => {
  if (!Number.isInteger(reps) || reps < 1) {
    throw new Error(`Reps must be a whole number of 1 or more: ${reps}`);
  }
  const lightestKg = liftKind === 'barbell' ? LIGHTEST_BAR_KG : 0;
  if (!Number.isFinite(weightKg)) throw new Error(`Weight is not a number: ${weightKg}`);
  if (weightKg < lightestKg) {
    throw new Error(
      liftKind === 'barbell'
        ? `Weight is below the lightest bar: ${weightKg}`
        : `Added weight is below 0: ${weightKg}`,
    );
  }
  if (weightKg > MAX_LOAD_KG) throw new Error(`Weight is above ${MAX_LOAD_KG} kg: ${weightKg}`);

  if (reps === 1) return { kg: weightKg, source: 'tested' };

  // Multiply first, divide last: weight × (30 + reps) / 30 is Epley without 1 / 30.
  const countedReps = Math.min(reps, EPLEY_MAX_REPS);
  const epleyKg = (weightKg * (30 + countedReps)) / 30;
  const roundedDownKg = Math.floor(removeFloatNoise(epleyKg * 2)) / 2;
  return { kg: Math.min(roundedDownKg, MAX_LOAD_KG), source: 'estimated' };
};
