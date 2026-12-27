// Rules: docs/requirements.md, section 2.
import { Equipment, isBodyweightOnly } from './lifts';
import { roundDownToHalfKilo } from './numbers';
import { lightestLoadKg, MAX_LOAD_KG } from './plates';

/** A lift's 1RM: tested (1 rep, the weight itself) or estimated (Epley). */
export type OneRepMax = {
  kg: number;
  source: 'tested' | 'estimated';
};

/** Above this many reps there is no estimate: Epley is trusted up to about 8 (section 2). */
export const EPLEY_MAX_REPS = 8;

/**
 * Turns a set into a 1RM. One rep is a **tested** 1RM: the weight itself. 2 to 8 reps
 * give an **estimated** 1RM with Epley (`weight × (1 + reps / 30)`), rounded **down**
 * to 0.5 kg so the guess never flatters. Above 8 reps there is **no estimate**
 * (`null`): formulas fall apart at high reps, Epley is trusted up to about 8. Nor is there
 * one from a pull-up set at bodyweight: Epley on 0 is 0, whatever the reps. Both are capped
 * at `MAX_LOAD_KG`.
 *
 * The steppers make bad input impossible, so anything else is a bug in our code and
 * throws.
 *
 * @param weightKg - The weight lifted: 15 kg or more on a barbell (the lightest bar),
 *   0 or more for a bodyweight lift (the weight added on the belt, `0` = bodyweight).
 * @param reps - A whole number, 1 or more.
 * @param equipment - `'barbell'` or `'bodyweight'` (strict pull-ups).
 * @returns The 1RM and whether it was tested or estimated, or `null` above 8 reps and for
 *   2 or more reps at bodyweight.
 * @throws If `reps` is not a whole number of 1 or more, or `weightKg` is not a number,
 *   below the lightest bar (barbell) or below 0 (bodyweight), or above `MAX_LOAD_KG`.
 * @example
 * calculateOneRepMax(140, 1, 'barbell')  // { kg: 140, source: 'tested' }
 * calculateOneRepMax(101, 5, 'barbell')  // { kg: 117.5, source: 'estimated' } (117.83, down)
 * calculateOneRepMax(100, 15, 'barbell') // null (above 8 reps)
 * calculateOneRepMax(0, 5, 'bodyweight') // null (bodyweight for reps)
 */
export const calculateOneRepMax = (
  weightKg: number,
  reps: number,
  equipment: Equipment,
): OneRepMax | null => {
  assertCountableSet(weightKg, reps, equipment);
  if (reps > EPLEY_MAX_REPS || isBodyweightForReps(weightKg, reps, equipment)) return null;
  return readCountedSet(weightKg, reps);
};

/**
 * `calculateOneRepMax` counting at most 8 reps, so it always answers: 120 × 10 reads as
 * 120 × 8 (you did 10, so you did 8). For an AMRAP, whose reps past 8 still say the
 * weight moved well (section 5).
 *
 * @throws Like `calculateOneRepMax`.
 * @example
 * calculateOneRepMaxCappingReps(120, 10, 'barbell') // { kg: 152, source: 'estimated' }
 */
export const calculateOneRepMaxCappingReps = (
  weightKg: number,
  reps: number,
  equipment: Equipment,
): OneRepMax => {
  assertCountableSet(weightKg, reps, equipment);
  return readCountedSet(weightKg, Math.min(reps, EPLEY_MAX_REPS));
};

/**
 * A pull-up set of 2 or more reps with nothing on the belt: it gives no 1RM (section 2).
 *
 * @example
 * isBodyweightForReps(0, 5, 'bodyweight') // true
 * isBodyweightForReps(0, 1, 'bodyweight') // false (a single: tested, Bodyweight)
 */
export const isBodyweightForReps = (
  weightKg: number,
  reps: number,
  equipment: Equipment,
): boolean => reps > 1 && isBodyweightOnly(weightKg, equipment);

const assertCountableSet = (weightKg: number, reps: number, equipment: Equipment) => {
  if (!Number.isInteger(reps) || reps < 1) {
    throw new Error(`Reps must be a whole number of 1 or more: ${reps}`);
  }
  const lightestKg = lightestLoadKg(equipment);
  if (!Number.isFinite(weightKg)) throw new Error(`Weight is not a number: ${weightKg}`);
  if (weightKg < lightestKg) {
    throw new Error(
      equipment === 'barbell'
        ? `Weight is below the lightest bar: ${weightKg}`
        : `Added weight is below 0: ${weightKg}`,
    );
  }
  if (weightKg > MAX_LOAD_KG) throw new Error(`Weight is above ${MAX_LOAD_KG} kg: ${weightKg}`);
};

/**
 * A set within `EPLEY_MAX_REPS`: one rep is the weight itself, more go through Epley,
 * rounded down to 0.5 kg.
 */
const readCountedSet = (weightKg: number, reps: number): OneRepMax => {
  if (reps === 1) return { kg: weightKg, source: 'tested' };
  // Epley rearranged: 1 + reps / 30 is (30 + reps) / 30. Multiplying first keeps the
  // maths exact (101 × 35 = 3535); only the last step divides.
  const epleyKg = (weightKg * (30 + reps)) / 30;
  return { kg: Math.min(roundDownToHalfKilo(epleyKg), MAX_LOAD_KG), source: 'estimated' };
};
