// Rules: docs/requirements.md, section 3 ("Pull-ups").
import { removeFloatNoise } from './numbers';

export type BeltTableRow = {
  /** On the belt. */
  kg: number;
  /** Bodyweight + belt, as a % of bodyweight + 1RM. */
  percent: number;
};

/** The smallest plate people hang on the belt. */
export const BELT_STEP_KG = 1.25;

/** Smallest first: one plate, then coarser as the 1RM grows. */
const TABLE_STEPS_KG = [BELT_STEP_KG, 2.5, 5, 10, 20, 50];
const MAX_STEPS = 10;

/**
 * The table of a small pull-up 1RM on Lift detail: the weights to hang on the belt, lightest first, up
 * to the 1RM, each with how heavy it is. It starts from the weights, not from the %: a 1RM
 * of a few kilos is a few % of the total, so every % up to 95 was 0 kg.
 *
 * @param oneRepMaxKg - On the belt, 0 or more.
 * @param bodyweightKg - What the lifter weighs, above 0.
 * @returns At most 11 rows; the last is the 1RM at 100 %, and no other row says 100.
 * @example
 * buildBeltTable({ oneRepMaxKg: 5, bodyweightKg: 80 })
 * // [{ kg: 0, percent: 94 }, { kg: 1.25, percent: 96 }, { kg: 2.5, percent: 97 },
 * //  { kg: 3.75, percent: 99 }, { kg: 5, percent: 100 }]
 */
export const buildBeltTable = ({
  oneRepMaxKg,
  bodyweightKg,
}: {
  oneRepMaxKg: number;
  bodyweightKg: number;
}): BeltTableRow[] => {
  const stepKg =
    TABLE_STEPS_KG.find((step) => oneRepMaxKg / step <= MAX_STEPS) ?? oneRepMaxKg / MAX_STEPS;
  const lighterCount = Math.ceil(removeFloatNoise(oneRepMaxKg / stepKg));
  const lighter = Array.from({ length: lighterCount }, (_, index) => {
    const kg = index * stepKg;
    const percent = Math.round(((bodyweightKg + kg) * 100) / (bodyweightKg + oneRepMaxKg));
    return { kg, percent: Math.min(percent, 99) };
  });
  return [...lighter, { kg: oneRepMaxKg, percent: 100 }];
};

/**
 * Where − or + takes a weight on the belt: the next whole number of 1.25 plates. From a
 * typed 2 kg a plain − 1.25 would give 0.75, which no plate makes.
 *
 * @param fromKg - The weight before the tap.
 * @param toKg - One step from it, as the stepper gives it.
 * @example
 * snapToBeltStep(2, 0.75)   // 1.25
 * snapToBeltStep(16, 17.25) // 16.25
 */
export const snapToBeltStep = (fromKg: number, toKg: number): number =>
  (toKg > fromKg ? Math.floor(toKg / BELT_STEP_KG) : Math.ceil(toKg / BELT_STEP_KG)) * BELT_STEP_KG;
