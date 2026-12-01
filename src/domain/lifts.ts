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
