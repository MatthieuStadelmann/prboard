// Rules: docs/requirements.md, sections 1 and 3.
import { removeFloatNoise } from './numbers';
import { BarKg, isLoadable, MAX_LOAD_KG } from './plates';

/** A suggested barbell load never asks for a plate smaller than a 1.25 per side. */
export const SUGGESTED_BARBELL_STEP_KG = 2.5;

/** On the belt that is one plate. */
const SUGGESTED_BELT_STEP_KG = 1.25;

/**
 * Rounds a weight to the nearest multiple of `stepKg`. An exact midpoint goes down
 * (116.25 → 115 on a 2.5 step, 113.25 → 113 on a 0.5 step): never heavier than the
 * plan on a coin toss. Float noise (60.75000000000001) counts as the exact value.
 *
 * @param kg - Any weight.
 * @param stepKg - The step, above 0: `0.5`, `2.5`.
 * @returns The rounded weight, never `-0`; `NaN` stays `NaN`.
 * @example
 * roundToStep(113.4, 2.5)  // 112.5
 * roundToStep(116.25, 2.5) // 115 (midpoint goes down)
 * roundToStep(113.25, 0.5) // 113
 */
export const roundToStep = (kg: number, stepKg: number): number => {
  const steps = removeFloatNoise(kg / stepKg);
  // ceil(x - 0.5), not round(x): an exact midpoint (46.5 steps) goes down to 46.
  const rounded = Math.ceil(steps - 0.5) * stepKg;
  // Math.ceil(-0.5) is -0: return a plain 0 so a bodyweight load never shows "-0".
  return Object.is(rounded, -0) ? 0 : rounded;
};

/**
 * Rounds a weight to the nearest 0.5 kg, the step every logged weight sits on.
 * An exact half-step goes down (113.25 → 113).
 *
 * It doesn't check the limits (the bar, `MAX_LOAD_KG`) or the plates.
 *
 * @param kg - Any weight.
 * @returns The rounded weight; `NaN` stays `NaN`.
 * @example
 * roundToHalfKilo(113.4)  // 113.5
 * roundToHalfKilo(113.25) // 113 (half-step goes down)
 * roundToHalfKilo(113.8)  // 114
 */
export const roundToHalfKilo = (kg: number): number => roundToStep(kg, 0.5);

/**
 * What a % is taken from: the 1RM on its bar, or on pull-ups the 1RM on the belt with the
 * bodyweight that is lifted with it.
 */
export type PercentBase =
  { oneRepMaxKg: number; barKg: BarKg } | { oneRepMaxKg: number; bodyweightKg: number };

/**
 * The weight to lift for a % of a 1RM, as the % table and the log-session pre-fill
 * suggest it. On a bar: the nearest 2.5 kg (`SUGGESTED_BARBELL_STEP_KG`), never above
 * the 1RM (if rounding goes above, the 1RM itself, 0.5 lower if the plates can't make
 * it), raised to the bar if below it; always safe to pass to `buildPlateBreakdown`.
 *
 * On pull-ups the % is of bodyweight + belt (section 3), and the load is what's left for
 * the belt: the nearest 1.25 kg, never above the 1RM, `0` when the bodyweight alone is
 * enough.
 *
 * @param base - The current 1RM, 0 to `MAX_LOAD_KG`, and its bar or bodyweight.
 * @param percent - The percentage as a whole number, above 0 up to 100: `81`, not `0.81`.
 * @returns The load in kg.
 * @throws If the 1RM is outside 0 to `MAX_LOAD_KG` or not a number, or if
 *   `percent` is outside above 0 to 100 or not a number.
 * @example
 * calculatePercentLoad({ oneRepMaxKg: 140, barKg: 20 }, 81)  // 112.5 (113.4)
 * calculatePercentLoad({ oneRepMaxKg: 155, barKg: 20 }, 75)  // 115 (116.25 is a midpoint: down)
 * calculatePercentLoad({ oneRepMaxKg: 139, barKg: 20 }, 100) // 139 (140 would beat the 1RM)
 * calculatePercentLoad({ oneRepMaxKg: 25, barKg: 20 }, 60)   // 20 (below the bar: empty bar)
 * calculatePercentLoad({ oneRepMaxKg: 20, bodyweightKg: 80 }, 90) // 10 (90 of 100 kg)
 */
export const calculatePercentLoad = (base: PercentBase, percent: number): number => {
  const { oneRepMaxKg } = base;
  if (!Number.isFinite(oneRepMaxKg) || oneRepMaxKg < 0 || oneRepMaxKg > MAX_LOAD_KG) {
    throw new Error(`1RM must be between 0 and ${MAX_LOAD_KG} kg: ${oneRepMaxKg}`);
  }
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
    throw new Error(`Percent must be above 0, up to 100: ${percent}`);
  }
  if ('bodyweightKg' in base) {
    const totalKg = ((oneRepMaxKg + base.bodyweightKg) * percent) / 100;
    const beltKg = roundToStep(totalKg - base.bodyweightKg, SUGGESTED_BELT_STEP_KG);
    return Math.max(Math.min(beltKg, oneRepMaxKg), 0);
  }
  const { barKg } = base;
  // Multiply first, divide last: 75 * 81 is exact, 75 * 0.81 is not.
  const exactKg = (oneRepMaxKg * percent) / 100;
  // Rounding to 2.5 can go above a 1RM that isn't on the 2.5 step (139 @ 100 % → 140).
  const load = Math.min(roundToStep(exactKg, SUGGESTED_BARBELL_STEP_KG), oneRepMaxKg);
  if (load <= barKg) return barKg;
  return isLoadable(load, barKg) ? load : load - 0.5;
};
