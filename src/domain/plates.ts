// Rules: docs/requirements.md, section 1.
import type { Equipment } from './lifts';

/** Plates the app suggests, heaviest first. No 25s: few people at the box use them. */
export const PLATES_KG = [20, 15, 10, 5, 2.5, 1.25, 1, 0.5] as const;

export type BarKg = 20 | 15;

export const MAX_LOAD_KG = 400;

/** The 15 kg bar, the lightest a barbell lift can be. */
export const LIGHTEST_BAR_KG: BarKg = 15;

/** The lowest load a lift accepts: the lightest bar, or 0 (bodyweight) on pull-ups. */
export const lightestLoadKg = (equipment: Equipment): number =>
  equipment === 'barbell' ? LIGHTEST_BAR_KG : 0;

// The plate maths runs in quarter-kilos (1.25 kg = 5) so it never touches a float.
const QUARTERS_PER_KG = 4;
const PLATES_IN_QUARTERS = PLATES_KG.map((kg) => kg * QUARTERS_PER_KG);
const MAX_SIDE_IN_QUARTERS = ((MAX_LOAD_KG - LIGHTEST_BAR_KG) / 2) * QUARTERS_PER_KG;

/**
 * Whether `candidate` beats `current` for the same per-side weight: fewer plates
 * wins; with the same count, the heavier plates win, compared from the top.
 *
 * @param candidate - Plates in quarter-kilos, heaviest first.
 * @param current - The best so far, or `null` if there is none yet.
 * @returns `true` if `candidate` should replace `current`.
 * @example
 * isBetterBreakdown([80, 40], [60, 60]) // true: 20 + 10 beats 15 + 15
 */
const isBetterBreakdown = (candidate: number[], current: number[] | null): boolean => {
  if (current === null) return true;
  if (candidate.length !== current.length) return candidate.length < current.length;
  const firstDifference = candidate.findIndex((plate, i) => plate !== current[i]);
  return firstDifference !== -1 && candidate[firstDifference] > current[firstDifference];
};

/**
 * Best breakdown for every per-side weight, built once: fewest plates, ties to the
 * heaviest. `null` = can't be loaded (0.25 and 0.75 per side).
 */
const BEST_SIDE_BREAKDOWNS: (number[] | null)[] = (() => {
  const best: (number[] | null)[] = [[]];
  for (let side = 1; side <= MAX_SIDE_IN_QUARTERS; side++) {
    best[side] = null;
    for (const plate of PLATES_IN_QUARTERS) {
      const rest = best[side - plate];
      if (plate > side || !rest) continue;
      const candidate = [...rest, plate].sort((a, b) => b - a);
      if (isBetterBreakdown(candidate, best[side])) best[side] = candidate;
    }
  }
  return best;
})();

/**
 * Whether a weight sits on a 0.5 kg step.
 *
 * @param kg - Any weight.
 * @returns `true` for `131` or `132.5`, `false` for `132.6`.
 */
const isHalfKiloStep = (kg: number): boolean => Number.isInteger(kg * 2);

/**
 * The weight one side of the bar carries, in quarter-kilos: (total − bar) / 2 × 4.
 *
 * @param totalKg - Bar plus plates, on a 0.5 kg step.
 * @param barKg - The bar.
 * @returns A whole number of quarter-kilos, e.g. `186` (46.5 kg) for 113 on the 20 kg bar.
 */
const toSideInQuarters = (totalKg: number, barKg: BarKg): number => (totalKg - barKg) * 2;

/**
 * Whether this total can be put on the bar with the box's plates (`PLATES_KG`).
 * Every 0.5 kg step from the bar up to `MAX_LOAD_KG` can, except bar + 0.5 and
 * bar + 1.5, which would need 0.25 kg per side.
 *
 * @param totalKg - Bar plus plates.
 * @param barKg - The bar.
 * @returns `false` for anything that can't be loaded, including `NaN` and loads off a 0.5 kg step.
 * @example
 * isLoadable(132.5, 20) // true
 * isLoadable(21.5, 20)  // false: 0.75 per side
 * isLoadable(132.6, 20) // false: not a 0.5 kg step
 */
export const isLoadable = (totalKg: number, barKg: BarKg): boolean =>
  Number.isFinite(totalKg) &&
  isHalfKiloStep(totalKg) &&
  totalKg >= barKg &&
  totalKg <= MAX_LOAD_KG &&
  BEST_SIDE_BREAKDOWNS[toSideInQuarters(totalKg, barKg)] !== null;

/**
 * The plates for ONE side of the bar: the fewest plates, heaviest first; on a tie,
 * the heavier plates win (30 per side is 20 + 10, not 15 + 15). The other side
 * carries the same.
 *
 * Expects a clean load: the caller rounds first (`calculatePercentLoad`). Anything
 * else is a bug in our code, so it throws instead of guessing.
 *
 * @param totalKg - Bar plus plates, a loadable 0.5 kg step from the bar to `MAX_LOAD_KG`.
 * @param barKg - The bar.
 * @returns Plates in kg, heaviest first; `[]` for an empty bar.
 * @throws If `totalKg` is not a 0.5 kg step, is below the bar, is above `MAX_LOAD_KG`,
 *   or can't be made with the plates (bar + 0.5, bar + 1.5).
 * @example
 * buildPlateBreakdown(113.5, 20) // [20, 20, 5, 1.25, 0.5]
 * buildPlateBreakdown(20, 20)    // []
 * buildPlateBreakdown(113.4, 20) // throws: round it first
 */
export const buildPlateBreakdown = (totalKg: number, barKg: BarKg): number[] => {
  if (!Number.isFinite(totalKg) || !isHalfKiloStep(totalKg)) {
    throw new Error(`Load is not a 0.5 kg step, round it first: ${totalKg}`);
  }
  if (totalKg < barKg) throw new Error(`Load is below the ${barKg} kg bar: ${totalKg}`);
  if (totalKg > MAX_LOAD_KG) throw new Error(`Load is above ${MAX_LOAD_KG} kg: ${totalKg}`);
  const side = BEST_SIDE_BREAKDOWNS[toSideInQuarters(totalKg, barKg)];
  if (!side)
    throw new Error(`Load can't be made with the plates: ${totalKg} on the ${barKg} kg bar`);
  return side.map((quarters) => quarters / QUARTERS_PER_KG);
};

/**
 * The plates for one side, or `null` when the load can't be put on the bar: for a load
 * that isn't rounded for the plates, like a 1RM (21.5 kg, 0.75 per side). Lift detail's
 * loaded bar draws the 1RM this way.
 *
 * @example
 * findPlateBreakdown(142.5, 20) // [20, 20, 20, 1.25]
 * findPlateBreakdown(21.5, 20)  // null
 */
export const findPlateBreakdown = (totalKg: number, barKg: BarKg): number[] | null =>
  isLoadable(totalKg, barKg) ? buildPlateBreakdown(totalKg, barKg) : null;
