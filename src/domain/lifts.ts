// Rules: docs/requirements.md, sections 6 and 7.

/**
 * How a lift's weight is counted. `barbell`: the total on the bar (bar + plates).
 * `bodyweight`: the weight added on the belt, `0` = bodyweight, no bar.
 */
export type Equipment = 'barbell' | 'bodyweight';

/**
 * The six lifts of v0 (the box's CYML list), in the fixed order the Lifts list uses for
 * never-logged lifts. The names live in strings, not here, so they can be translated.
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
 * Orders lifts for the Lifts list: the most recently logged first, by the log's date
 * (a log backdated to 15 Nov ranks as 15 Nov); on the same date, the one saved last
 * first. Never-logged lifts come after, in the fixed order of `LIFTS`. Opening a lift
 * doesn't count: only logs do.
 *
 * @param lifts - Lifts with their last log (`null` = never logged). Not mutated.
 * @returns A new, sorted array.
 */
export const sortByRecentUse = <
  T extends { key: LiftKey; lastLog: { date: string; savedAt: string } | null },
>(
  lifts: T[],
): T[] => {
  const fixedPosition = (key: LiftKey) => LIFTS.findIndex((lift) => lift.key === key);
  return [...lifts].sort((a, b) => {
    if (a.lastLog && b.lastLog) {
      if (a.lastLog.date !== b.lastLog.date) return a.lastLog.date < b.lastLog.date ? 1 : -1;
      return a.lastLog.savedAt < b.lastLog.savedAt ? 1 : -1;
    }
    if (a.lastLog) return -1;
    if (b.lastLog) return 1;
    return fixedPosition(a.key) - fixedPosition(b.key);
  });
};
