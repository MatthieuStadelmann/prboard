// Rules: docs/requirements.md, section 3.
import { calculatePercentLoad } from './loads';
import { BarKg, buildPlateBreakdown } from './plates';

/** The rows of the Lift detail % table. */
export const PERCENT_TABLE_PERCENTS = [60, 65, 70, 75, 80, 85, 90, 95] as const;

export type PercentTableRow = {
  percent: number;
  kg: number;
  /** Plates for one side, heaviest first; `[]` = empty bar; `null` = no bar (pull-ups). */
  platesPerSide: number[] | null;
};

const SMALL_ONE_REP_MAX_KG = 20;

/**
 * The bar a lift's % table uses. The user's choice for that lift wins; a lift never
 * toggled gets the 15 kg bar when its 1RM is below 20 (else every row would be an
 * empty 20 kg bar), otherwise 20.
 *
 * @param oneRepMaxKg - The lift's current 1RM.
 * @param chosenBarKg - The bar the user picked for this lift, or `null` if never toggled.
 * @returns The bar to use.
 * @example
 * resolveBarKg(18, null) // 15
 * resolveBarKg(18, 20)   // 20 (the user's choice wins)
 * resolveBarKg(140, null) // 20
 */
export const resolveBarKg = (oneRepMaxKg: number, chosenBarKg: BarKg | null): BarKg =>
  chosenBarKg ?? (oneRepMaxKg < SMALL_ONE_REP_MAX_KG ? 15 : 20);

/**
 * The Lift detail % table: one row per `PERCENT_TABLE_PERCENTS`, each with the load
 * (see `calculatePercentLoad`) and its plates per side. Rows that land on the same
 * weight are all kept.
 *
 * @param oneRepMaxKg - The lift's current 1RM, tested or estimated.
 * @param barKg - The bar (see `resolveBarKg`), or `null` for pull-ups: then `kg` is the
 *   weight added on the belt (`0` = bodyweight) and there are no plates per side.
 * @returns 8 rows, 60 % to 95 %.
 * @throws If `oneRepMaxKg` is outside 0 to `MAX_LOAD_KG` (see `calculatePercentLoad`).
 * @example
 * buildPercentTable(25, 20)[7] // { percent: 95, kg: 22.5, platesPerSide: [1.25] }
 */
export const buildPercentTable = (oneRepMaxKg: number, barKg: BarKg | null): PercentTableRow[] =>
  PERCENT_TABLE_PERCENTS.map((percent) => {
    const kg = calculatePercentLoad(oneRepMaxKg, percent, barKg);
    return {
      percent,
      kg,
      platesPerSide: barKg === null ? null : buildPlateBreakdown(kg, barKg),
    };
  });

/**
 * Whether every row is bodyweight (a pull-up 1RM of +0): the table then has nothing to
 * tell, and Lift detail shows one card instead of eight "Bodyweight" rows. A table where
 * only some rows round to 0 is still shown.
 *
 * @param rows - From `buildPercentTable`.
 * @returns `true` if every row's load is 0.
 * @example
 * isEveryRowBodyweight(buildPercentTable(0, null)) // true
 * isEveryRowBodyweight(buildPercentTable(5, null)) // false
 */
export const isEveryRowBodyweight = (rows: PercentTableRow[]): boolean =>
  rows.every((row) => row.kg === 0);
