// Rules: docs/requirements.md, section 4.
import type { Equipment } from '@/domain/lifts';
import { calculatePercentLoad } from '@/domain/loads';
import type { Log, LoggedSet } from '@/domain/logs';
import { lightestLoadKg, type BarKg } from '@/domain/plates';

/**
 * Log session before it's saved. The scheme ("sets × reps @ %") pre-fills `sets`;
 * of the scheme only the % is stored (`pickPercentToSave`). `fillKg` is the weight the
 * scheme puts on every set: from the % when the lift has a 1RM, typed by hand when it
 * doesn't.
 */
export type LogDraft = Pick<Log, 'date' | 'note' | 'sets'> & {
  reps: number;
  percent: number;
  fillKg: number;
};

/** How far the scheme steppers go. The % stops at 100 (no table row is above it). */
export const SCHEME_LIMITS = {
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 30 },
  percent: { min: 30, max: 100 },
} as const;

const DEFAULT_SCHEME = { setCount: 3, reps: 5, percent: 75 };

/** What the % turns into: the lift's 1RM and bar, or `null` for a lift with no 1RM. */
export type PercentBase = { oneRepMaxKg: number; barKg: BarKg | null } | null;

const fillSets = (count: number, weightKg: number, reps: number): LoggedSet[] =>
  Array.from({ length: count }, () => ({ weightKg, reps }));

const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(Math.max(value, min), max);

/**
 * A new log: 3 × 5 @ 75 %, dated today. With no 1RM the sets start at the bar (0 for
 * pull-ups) and the weight is set by hand.
 *
 * @param emptyBarKg - The bar a no-1RM lift starts at; ignored for pull-ups.
 */
export const createLogDraft = ({
  today,
  percentBase,
  equipment,
  emptyBarKg,
}: {
  today: string;
  percentBase: PercentBase;
  equipment: Equipment;
  emptyBarKg: BarKg;
}): LogDraft => {
  const { setCount, reps, percent } = DEFAULT_SCHEME;
  const fillKg = percentBase
    ? calculatePercentLoad(percentBase.oneRepMaxKg, percent, percentBase.barKg)
    : equipment === 'barbell'
      ? emptyBarKg
      : lightestLoadKg(equipment);
  return { date: today, note: '', reps, percent, fillKg, sets: fillSets(setCount, fillKg, reps) };
};

/**
 * A saved log, opened to edit, with the % it was saved with. A log saved before the %
 * was stored has none: it's worked back from the first set and today's 1RM (113.5 of
 * 140 → 81 %), within the stepper's range.
 */
export const draftFromLog = (log: Log, percentBase: PercentBase): LogDraft => {
  const [first] = log.sets;
  const percent =
    log.percent ??
    (percentBase && percentBase.oneRepMaxKg > 0
      ? clamp(Math.round((first.weightKg * 100) / percentBase.oneRepMaxKg), SCHEME_LIMITS.percent)
      : DEFAULT_SCHEME.percent);
  return {
    date: log.date,
    note: log.note,
    sets: log.sets,
    reps: first.reps,
    percent,
    fillKg: first.weightKg,
  };
};

const refillWeights = (draft: LogDraft, fillKg: number): LogDraft => ({
  ...draft,
  fillKg,
  sets: draft.sets.map((set) => ({ ...set, weightKg: fillKg })),
});

/** A new %: every set gets the new weight, even ones changed by hand; reps stay. */
export const changePercent = (
  draft: LogDraft,
  percent: number,
  percentBase: NonNullable<PercentBase>,
): LogDraft => ({
  ...refillWeights(
    draft,
    calculatePercentLoad(percentBase.oneRepMaxKg, percent, percentBase.barKg),
  ),
  percent,
});

/** No 1RM: the weight typed for every set. Works like a new %. */
export const changeFillKg = (draft: LogDraft, fillKg: number): LogDraft =>
  refillWeights(draft, fillKg);

/** The scheme's reps: every set gets them; weights stay. */
export const changeSchemeReps = (draft: LogDraft, reps: number): LogDraft => ({
  ...draft,
  reps,
  sets: draft.sets.map((set) => ({ ...set, reps })),
});

/** More sets are added at the scheme's weight and reps; fewer drops the last ones. */
export const changeSetCount = (draft: LogDraft, count: number): LogDraft => ({
  ...draft,
  sets:
    count <= draft.sets.length
      ? draft.sets.slice(0, count)
      : [...draft.sets, ...fillSets(count - draft.sets.length, draft.fillKg, draft.reps)],
});

/** One set's own weight or reps: only that set changes. */
export const changeSet = (draft: LogDraft, index: number, set: LoggedSet): LogDraft => ({
  ...draft,
  sets: draft.sets.map((current, i) => (i === index ? set : current)),
});

/**
 * The % a log is saved with: the stepper's when the sets came from it. With no 1RM
 * there is no stepper: a new log saves none, an edited one keeps what it had.
 *
 * @param savedPercent - The edited log's saved %; `null` for a new log.
 */
export const pickPercentToSave = (
  draft: LogDraft,
  percentBase: PercentBase,
  savedPercent: number | null,
): number | null => (percentBase ? draft.percent : savedPercent);

/** Whether leaving should ask "Discard this log?". */
export const hasChanged = (before: LogDraft, after: LogDraft): boolean =>
  before.date !== after.date ||
  before.note !== after.note ||
  before.percent !== after.percent ||
  before.sets.length !== after.sets.length ||
  before.sets.some(
    (set, i) => set.weightKg !== after.sets[i].weightKg || set.reps !== after.sets[i].reps,
  );
