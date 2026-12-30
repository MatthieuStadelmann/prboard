// Rules: docs/requirements.md, sections 2, 6 and 7.

/**
 * How a lift's weight is counted. `barbell`: the total on the bar (bar + plates).
 * `bodyweight`: the weight added on the belt, `0` = bodyweight, no bar.
 */
export type Equipment = 'barbell' | 'bodyweight';

export type LiftGroup = (typeof LIFT_GROUPS)[number];

export type LiftKind = { equipment: Equipment; group: LiftGroup };

/** Whether only a single gives this lift a 1RM, so longer sets never estimate one (section 2). */
export const countsOnlySingles = ({ group }: LiftKind): boolean => group === 'olympic';

/** The Lifts list's tabs, in the order they show. */
export const LIFT_GROUPS = ['strength', 'olympic'] as const;

/**
 * Every lift, in a fixed order (the database's). The names live in strings, not here, so
 * they can be translated. `startsHidden`: waits in Add lift until the user adds it.
 */
export const LIFTS = [
  { key: 'backSquat', equipment: 'barbell', group: 'strength', startsHidden: false },
  { key: 'frontSquat', equipment: 'barbell', group: 'strength', startsHidden: false },
  { key: 'strictPress', equipment: 'barbell', group: 'strength', startsHidden: false },
  { key: 'benchPress', equipment: 'barbell', group: 'strength', startsHidden: false },
  { key: 'deadlift', equipment: 'barbell', group: 'strength', startsHidden: false },
  { key: 'strictPullUp', equipment: 'bodyweight', group: 'strength', startsHidden: false },
  { key: 'pushPress', equipment: 'barbell', group: 'strength', startsHidden: true },
  { key: 'thruster', equipment: 'barbell', group: 'strength', startsHidden: true },
  { key: 'snatch', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'powerSnatch', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'clean', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'powerClean', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'cleanAndJerk', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'jerk', equipment: 'barbell', group: 'olympic', startsHidden: false },
  { key: 'overheadSquat', equipment: 'barbell', group: 'olympic', startsHidden: false },
] as const satisfies readonly ({ key: string; startsHidden: boolean } & LiftKind)[];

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
