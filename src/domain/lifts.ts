// Rules: docs/requirements.md, sections 2, 6 and 7.

/**
 * How a lift's weight is counted. `barbell`: the total on the bar (bar + plates).
 * `bodyweight`: the weight added on the belt, `0` = bodyweight, no bar.
 */
export type Equipment = 'barbell' | 'bodyweight';

export type LiftGroup = 'strength' | 'olympic';

export type LiftKind = { equipment: Equipment; group: LiftGroup };

/**
 * The six lifts of v0 (the box's CYML list), in a fixed order (the database's). The
 * names live in strings, not here, so they can be translated.
 */
export const LIFTS = [
  { key: 'backSquat', equipment: 'barbell', group: 'strength' },
  { key: 'frontSquat', equipment: 'barbell', group: 'strength' },
  { key: 'strictPress', equipment: 'barbell', group: 'strength' },
  { key: 'benchPress', equipment: 'barbell', group: 'strength' },
  { key: 'deadlift', equipment: 'barbell', group: 'strength' },
  { key: 'strictPullUp', equipment: 'bodyweight', group: 'strength' },
] as const satisfies readonly ({ key: string } & LiftKind)[];

export type LiftKey = (typeof LIFTS)[number]['key'];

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
