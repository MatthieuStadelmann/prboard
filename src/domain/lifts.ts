// Rules: docs/requirements.md, sections 6 and 7.

/**
 * How a lift's weight is counted. `barbell`: the total on the bar (bar + plates).
 * `bodyweight`: the weight added on the belt, `0` = bodyweight, no bar.
 */
export type Equipment = 'barbell' | 'bodyweight';

/**
 * A pull-up with nothing on the belt: the load is the lifter's bodyweight alone, written
 * as the word "Bodyweight" (section 1). Epley on it is 0, so it never estimates a 1RM.
 */
export const isBodyweightOnly = (kg: number, equipment: Equipment): boolean =>
  equipment === 'bodyweight' && kg === 0;

/**
 * The six lifts of v0 (the box's CYML list), in the fixed order Edit lifts uses. The
 * names live in strings, not here, so they can be translated.
 */
export const LIFTS = [
  { key: 'backSquat', equipment: 'barbell' },
  { key: 'frontSquat', equipment: 'barbell' },
  { key: 'strictPress', equipment: 'barbell' },
  { key: 'benchPress', equipment: 'barbell' },
  { key: 'deadlift', equipment: 'barbell' },
  { key: 'strictPullUp', equipment: 'bodyweight' },
] as const satisfies readonly { key: string; equipment: Equipment }[];

export type LiftKey = (typeof LIFTS)[number]['key'];

/** The given lift keys in the fixed `LIFTS` order, whatever order they came in. */
export const sortInLiftOrder = (keys: readonly LiftKey[]): LiftKey[] =>
  LIFTS.map((lift) => lift.key).filter((key) => keys.includes(key));

/**
 * Orders lifts for the Lifts list: alphabetically by the name shown, for now (decided
 * 2026-12-06), so each lift keeps its place whatever was logged. The names come from
 * the caller, so a translated list sorts by its own names.
 *
 * @param lifts - Not mutated.
 * @param nameOf - The lift's name as shown, `strings.lifts.names[key]`.
 * @returns A new, sorted array.
 */
export const sortByName = <T extends { key: LiftKey }>(
  lifts: readonly T[],
  nameOf: (key: LiftKey) => string,
): T[] => [...lifts].sort((a, b) => nameOf(a.key).localeCompare(nameOf(b.key)));

/**
 * Edit lifts: ticks or unticks a lift, in `LIFTS` order. `null` when unticking would
 * leave the Lifts list empty: at least one lift stays (section 7).
 */
export const toggleVisibleLift = (
  visibleKeys: readonly LiftKey[],
  key: LiftKey,
): LiftKey[] | null => {
  if (!visibleKeys.includes(key)) return sortInLiftOrder([...visibleKeys, key]);
  if (visibleKeys.length === 1) return null;
  return visibleKeys.filter((visible) => visible !== key);
};
