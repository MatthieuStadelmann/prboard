// Rules: docs/requirements.md, section 2.
import { countsOnlySingles, type Equipment, type LiftKind } from './lifts';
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
 * (`null`): formulas fall apart at high reps, Epley is trusted up to about 8. Both are
 * capped at `MAX_LOAD_KG`.
 *
 * A pull-up lifts the lifter too, so Epley runs on bodyweight + belt and the bodyweight
 * comes off again: the 1RM is always the weight on the belt.
 *
 * An Olympic lift gets no estimate: only a single gives a 1RM.
 *
 * The steppers make bad input impossible, so anything else is a bug in our code and
 * throws.
 *
 * @param weightKg - The weight lifted: 15 kg or more on a barbell (the lightest bar),
 *   0 or more for a bodyweight lift (the weight added on the belt, `0` = bodyweight).
 * @param reps - A whole number, 1 or more.
 * @param lift - Its equipment (`'bodyweight'` = strict pull-ups) and its group.
 * @param bodyweightKg - What the lifter weighs, for `'bodyweight'` lifts; `null` = not
 *   known (no estimate). A barbell lift ignores it.
 * @returns The 1RM and whether it was tested or estimated, or `null` for no estimate.
 * @throws If `reps` is not a whole number of 1 or more, or `weightKg` is not a number,
 *   below the lightest bar (barbell) or below 0 (bodyweight), or above `MAX_LOAD_KG`.
 * @example
 * calculateOneRepMax(140, 1, backSquat, null)  // { kg: 140, source: 'tested' }
 * calculateOneRepMax(101, 5, backSquat, null)  // { kg: 117.5, source: 'estimated' } (117.83, down)
 * calculateOneRepMax(100, 15, backSquat, null) // null (above 8 reps)
 * calculateOneRepMax(70, 3, snatch, null)      // null (Olympic: singles only)
 * calculateOneRepMax(0, 5, strictPullUp, 80)   // { kg: 13, source: 'estimated' } (93.33 − 80, down)
 */
export const calculateOneRepMax = (
  weightKg: number,
  reps: number,
  lift: LiftKind,
  bodyweightKg: number | null,
): OneRepMax | null => {
  assertCountableSet(weightKg, reps, lift.equipment);
  return reps > EPLEY_MAX_REPS ? null : readCountedSet(weightKg, reps, lift, bodyweightKg);
};

/**
 * `calculateOneRepMax` counting at most 8 reps: 120 × 10 reads as 120 × 8 (you did
 * 10, so you did 8). For an AMRAP, whose reps past 8 still say the
 * weight moved well (section 5).
 *
 * @throws Like `calculateOneRepMax`.
 * @example
 * calculateOneRepMaxCappingReps(120, 10, backSquat, null) // { kg: 152, source: 'estimated' }
 */
export const calculateOneRepMaxCappingReps = (
  weightKg: number,
  reps: number,
  lift: LiftKind,
  bodyweightKg: number | null,
): OneRepMax | null => {
  assertCountableSet(weightKg, reps, lift.equipment);
  return readCountedSet(weightKg, Math.min(reps, EPLEY_MAX_REPS), lift, bodyweightKg);
};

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
const readCountedSet = (
  weightKg: number,
  reps: number,
  lift: LiftKind,
  bodyweightKg: number | null,
): OneRepMax | null => {
  if (reps === 1) return { kg: weightKg, source: 'tested' };
  if (countsOnlySingles(lift)) return null;
  const bodyKg = lift.equipment === 'barbell' ? 0 : bodyweightKg;
  if (bodyKg === null) return null;
  // Epley rearranged: 1 + reps / 30 is (30 + reps) / 30. Multiplying first keeps the
  // maths exact (101 × 35 = 3535); only the last step divides.
  const epleyKg = ((weightKg + bodyKg) * (30 + reps)) / 30 - bodyKg;
  return { kg: Math.min(roundDownToHalfKilo(epleyKg), MAX_LOAD_KG), source: 'estimated' };
};
