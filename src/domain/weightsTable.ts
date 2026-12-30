// Rules: docs/requirements.md, section 3.
import { type BeltTableRow, buildBeltTable } from './beltTable';
import { buildPercentTable, findPercentBase, type PercentTableRow } from './percentTable';

/** The table Lift detail's Weights tab shows, or what it still needs to have one. */
export type WeightsTable =
  | { kind: 'percentTable'; rows: PercentTableRow[] }
  | { kind: 'beltTable'; rows: BeltTableRow[] }
  | { kind: 'needsOneRepMax' }
  | { kind: 'needsBodyweight' };

/**
 * @example
 * // Pull-ups at 80 kg: +50 → percentTable, +5 → beltTable (80 % is 0 kg on the belt)
 */
export const chooseWeightsTable = (lift: Parameters<typeof findPercentBase>[0]): WeightsTable => {
  const { oneRepMaxKg, bodyweightKg } = lift;
  if (oneRepMaxKg === null) return { kind: 'needsOneRepMax' };
  const percentBase = findPercentBase(lift);
  if (percentBase) return { kind: 'percentTable', rows: buildPercentTable(percentBase) };
  if (bodyweightKg === null) return { kind: 'needsBodyweight' };
  return { kind: 'beltTable', rows: buildBeltTable({ oneRepMaxKg, bodyweightKg }) };
};
