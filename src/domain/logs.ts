// Rules: docs/requirements.md, sections 4 and 7.

/** One set as it was done: the weight (on the belt for pull-ups) and the reps. */
export type LoggedSet = {
  weightKg: number;
  reps: number;
  /**
   * Done as many reps as possible: a max effort, so a 1RM signal (sections 4 and 5).
   * Only the last set can be marked today, but it's stored per set.
   */
  isAmrap: boolean;
};

/** A set's weight and reps alone: "120 × 8", without the AMRAP marker. */
export type WeightAndReps = Pick<LoggedSet, 'weightKg' | 'reps'>;

/** One lift on one day, with its sets in order. */
export type Log = {
  id: string;
  liftId: string;
  /** A calendar day, '2026-11-29', never a timestamp. */
  date: string;
  /** '' when there is none. */
  note: string;
  sets: LoggedSet[];
  /**
   * The % picked in the scheme: the plan, kept as picked even when sets are changed by
   * hand. `null` when the sets weren't filled from a % (no 1RM), or the log was saved
   * before the % was stored.
   */
  percent: number | null;
};

/**
 * The set a Sessions row shows: the highest weight, more reps on a tie.
 *
 * @param sets - A log's sets; a log always has at least one.
 * @throws If `sets` is empty: that's a bug, Save is disabled without a set.
 * @example
 * findHeaviestSet([{ weightKg: 113.5, reps: 5, … }, { weightKg: 113.5, reps: 9, … }]) // 113.5 × 9
 */
export const findHeaviestSet = (sets: LoggedSet[]): LoggedSet => {
  if (sets.length === 0) throw new Error('A log has at least one set');
  return sets.reduce((heaviest, set) => {
    const isHeavier = set.weightKg > heaviest.weightKg;
    const isSameWeightMoreReps = set.weightKg === heaviest.weightKg && set.reps > heaviest.reps;
    return isHeavier || isSameWeightMoreReps ? set : heaviest;
  });
};

/**
 * Same sets in the same order, AMRAP marker included: an edit that leaves them alone
 * doesn't re-run PR detection.
 */
export const haveSameSets = (before: LoggedSet[], after: LoggedSet[]): boolean =>
  before.length === after.length &&
  before.every(
    (set, index) =>
      set.weightKg === after[index].weightKg &&
      set.reps === after[index].reps &&
      set.isAmrap === after[index].isAmrap,
  );

/** Whether both have the same AMRAP, weight and reps; `false` when either has none. */
export const haveSameAmrap = (before: LoggedSet[], after: LoggedSet[]): boolean => {
  const amrapBefore = before.find((set) => set.isAmrap);
  const amrapAfter = after.find((set) => set.isAmrap);
  return (
    amrapBefore !== undefined &&
    amrapBefore.weightKg === amrapAfter?.weightKg &&
    amrapBefore.reps === amrapAfter.reps
  );
};

/** A note fits on one Sessions row next to a record's pill (section 4). */
export const NOTE_MAX_LENGTH = 30;

/** Whether a log's last set was the AMRAP: the next log of the lift starts with the switch on. */
export const endsOnAmrap = (sets: LoggedSet[]): boolean => sets.at(-1)?.isAmrap ?? false;
