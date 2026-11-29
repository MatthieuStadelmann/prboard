// Rules: docs/requirements.md, sections 1 and 3.
import { BarKg, isLoadable, MAX_LOAD_KG } from './plates';

/**
 * Drops float noise by keeping 6 decimals: 121.50000000000003 → 121.5.
 * Noise sits around the 15th decimal and real weights have at most 2, so 6 is safe.
 *
 * @param value - A number that may carry float noise.
 * @returns The same number with the noise gone.
 */
const removeFloatNoise = (value: number): number => Math.round(value * 1e6) / 1e6;

/**
 * Rounds a weight to the nearest 0.5 kg. An exact half-step goes down
 * (113.25 → 113): never heavier than the plan on a coin toss. Float noise
 * (60.75000000000001) counts as the exact value.
 *
 * It doesn't check the bar or the plates: `calculatePercentLoad` does.
 *
 * @param kg - Any weight.
 * @returns The rounded weight; `NaN` stays `NaN`.
 * @example
 * roundLoad(113.4)  // 113.5
 * roundLoad(113.25) // 113 (half-step goes down)
 * roundLoad(113.8)  // 114
 */
export const roundLoad = (kg: number): number => {
  const halfKilos = removeFloatNoise(kg * 2);
  const rounded = Math.ceil(halfKilos - 0.5) / 2;
  // Math.ceil(-0.5) is -0: return a plain 0 so a bodyweight load never shows "-0".
  return Object.is(rounded, -0) ? 0 : rounded;
};

/**
 * The weight to lift for a % of a 1RM, as the % table and the log-session pre-fill
 * show it: rounded with `roundLoad`, raised to the bar if below it, and stepped down
 * 0.5 kg when it lands on a weight the plates can't make (bar + 0.5, bar + 1.5).
 *
 * The result is always safe to pass to `buildPlateBreakdown`.
 *
 * @param oneRepMaxKg - The current 1RM, 0 or more. For pull-ups, the weight added on the belt.
 * @param percent - The percentage as a whole number: `81`, not `0.81`.
 * @param barKg - The bar, or `null` for pull-ups (no bar: the load is only rounded,
 *   and `0` means bodyweight).
 * @returns The load in kg.
 * @throws If `oneRepMaxKg` is negative or not a number, if `percent` is 0 or less or
 *   not a number, or if a barbell load lands above `MAX_LOAD_KG` (open question O6).
 * @example
 * calculatePercentLoad(140, 81, 20)  // 113.5
 * calculatePercentLoad(27, 80, 20)   // 21 (21.5 can't be loaded)
 * calculatePercentLoad(25, 60, 20)   // 20 (below the bar: empty bar)
 * calculatePercentLoad(20, 81, null) // 16 (pull-up, +16 kg on the belt)
 */
export const calculatePercentLoad = (
  oneRepMaxKg: number,
  percent: number,
  barKg: BarKg | null,
): number => {
  if (!Number.isFinite(oneRepMaxKg) || oneRepMaxKg < 0) {
    throw new Error(`1RM must be a weight of 0 kg or more: ${oneRepMaxKg}`);
  }
  if (!Number.isFinite(percent) || percent <= 0) {
    throw new Error(`Percent must be above 0: ${percent}`);
  }
  // Multiply first, divide last: 75 * 81 is exact, 75 * 0.81 is not.
  const load = roundLoad((oneRepMaxKg * percent) / 100);
  if (barKg === null) return load;
  if (load > MAX_LOAD_KG) throw new Error(`Load is above ${MAX_LOAD_KG} kg: ${load}`);
  if (load <= barKg) return barKg;
  return isLoadable(load, barKg) ? load : load - 0.5;
};
