// Rules: docs/requirements.md, section 4.
import type { Equipment } from '@/domain/lifts';
import { calculatePercentLoad, type PercentBase } from '@/domain/loads';
import { endsOnAmrap, haveSameSets, type Log, type LoggedSet } from '@/domain/logs';
import { lightestLoadKg, type BarKg } from '@/domain/plates';

/**
 * How the scheme sets the weight: the % stepper, or the typed kg box (a log that isn't
 * a % of the 1RM, and always for a lift with no 1RM). Section 4, "%" or "kg".
 */
export type WeightMode = 'percent' | 'kg';

/**
 * Log session before it's saved. The scheme ("sets × reps @ %", or in kg) pre-fills
 * `sets`; of the scheme only the % is stored (`pickPercentToSave`), and only in
 * "%". `fillKg` is the weight the scheme puts on every set: from the % in "%",
 * typed in the kg box in kg.
 */
export type LogDraft = Pick<Log, 'date' | 'note' | 'sets'> & {
  mode: WeightMode;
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

const fillSets = (count: number, weightKg: number, reps: number): LoggedSet[] =>
  Array.from({ length: count }, () => ({ weightKg, reps, isAmrap: false }));

/** Only the last set can be the AMRAP (section 4): every other set is unmarked. */
const withLastSetAmrap = (sets: LoggedSet[], isOn: boolean): LoggedSet[] =>
  sets.map((set, index) => ({ ...set, isAmrap: isOn && index === sets.length - 1 }));

/**
 * A new log: 3 × 5 @ 75 %, dated today, always in "%" when the lift has
 * percentages. With none (no 1RM, or a small one on pull-ups) it's in kg: the sets start
 * at the bar (0 for pull-ups).
 *
 * @param emptyBarKg - The bar a no-1RM lift starts at; ignored for pull-ups.
 * @param startsWithAmrap - The lift's latest log ended on an AMRAP: "Last set AMRAP"
 *   starts on (section 4).
 */
export const createLogDraft = ({
  today,
  percentBase,
  equipment,
  emptyBarKg,
  startsWithAmrap,
}: {
  today: string;
  percentBase: PercentBase | null;
  equipment: Equipment;
  emptyBarKg: BarKg;
  startsWithAmrap: boolean;
}): LogDraft => {
  const { setCount, reps, percent } = DEFAULT_SCHEME;
  const fillKg = percentBase
    ? calculatePercentLoad(percentBase, percent)
    : equipment === 'barbell'
      ? emptyBarKg
      : lightestLoadKg(equipment);
  return {
    date: today,
    note: '',
    mode: percentBase ? 'percent' : 'kg',
    reps,
    percent,
    fillKg,
    sets: withLastSetAmrap(fillSets(setCount, fillKg, reps), startsWithAmrap),
  };
};

/**
 * A saved log, opened to edit. With a saved % it reopens in "%" at that %; with none
 * it's a kg log and reopens in kg, the box at the first set's weight. A log whose lift
 * has no 1RM any more has no % stepper: kg, whatever was saved.
 */
export const draftFromLog = (log: Log, percentBase: PercentBase | null): LogDraft => {
  const [first] = log.sets;
  return {
    date: log.date,
    note: log.note,
    sets: log.sets,
    mode: percentBase && log.percent !== null ? 'percent' : 'kg',
    reps: first.reps,
    percent: log.percent ?? DEFAULT_SCHEME.percent,
    fillKg: first.weightKg,
  };
};

/**
 * "%" ↔ kg. The sets stay as they are, both ways: switching to kg leaves the box at
 * the weight the % gave; switching to "%" refills nothing until the % is changed.
 */
export const switchMode = (draft: LogDraft, mode: WeightMode): LogDraft => ({ ...draft, mode });

const refillWeights = (draft: LogDraft, fillKg: number): LogDraft => ({
  ...draft,
  fillKg,
  sets: draft.sets.map((set) => ({ ...set, weightKg: fillKg })),
});

/** A new %: every set gets the new weight, even ones changed by hand; reps stay. */
export const changePercent = (
  draft: LogDraft,
  percent: number,
  percentBase: PercentBase,
): LogDraft => ({
  ...refillWeights(draft, calculatePercentLoad(percentBase, percent)),
  percent,
});

/** The kg box: the weight typed for every set. Works like a new %. */
export const changeFillKg = (draft: LogDraft, fillKg: number): LogDraft =>
  refillWeights(draft, fillKg);

/** The scheme's reps: every set gets them; weights stay. */
export const changeSchemeReps = (draft: LogDraft, reps: number): LogDraft => ({
  ...draft,
  reps,
  sets: draft.sets.map((set) => ({ ...set, reps })),
});

/**
 * More sets are added at the scheme's weight and reps; fewer drops the last ones. The
 * AMRAP marker moves to the new last set (3 sets → 4: set 4 is the AMRAP).
 */
export const changeSetCount = (draft: LogDraft, count: number): LogDraft => ({
  ...draft,
  sets: withLastSetAmrap(
    count <= draft.sets.length
      ? draft.sets.slice(0, count)
      : [...draft.sets, ...fillSets(count - draft.sets.length, draft.fillKg, draft.reps)],
    endsOnAmrap(draft.sets),
  ),
});

/** "Last set AMRAP": marks or unmarks the last set; weights and reps stay. */
export const markLastSetAmrap = (draft: LogDraft, isOn: boolean): LogDraft => ({
  ...draft,
  sets: withLastSetAmrap(draft.sets, isOn),
});

/** One set's own weight or reps: only that set changes. */
export const changeSet = (
  draft: LogDraft,
  index: number,
  change: Partial<LoggedSet>,
): LogDraft => ({
  ...draft,
  sets: draft.sets.map((set, i) => (i === index ? { ...set, ...change } : set)),
});

/**
 * The % a log is saved with: the stepper's in "%", none in kg. When the lift has no
 * percentages there is no stepper: a new log saves none, an edited one keeps what it had
 * until the kg box gives its sets another weight.
 *
 * @param editedLog - As it was saved; `null` for a new log.
 */
export const pickPercentToSave = (
  draft: LogDraft,
  percentBase: PercentBase | null,
  editedLog: Pick<Log, 'percent' | 'sets'> | null,
): number | null => {
  if (percentBase) return draft.mode === 'percent' ? draft.percent : null;
  const isFillUnchanged = editedLog?.sets[0].weightKg === draft.fillKg;
  return editedLog && isFillUnchanged ? editedLog.percent : null;
};

/** Whether leaving should ask "Discard this log?", and an edited log has something to save. */
export const hasChanged = (before: LogDraft, after: LogDraft): boolean =>
  before.date !== after.date ||
  before.mode !== after.mode ||
  before.note !== after.note ||
  before.percent !== after.percent ||
  !haveSameSets(before.sets, after.sets);

/** A new log saves as pre-filled; a saved one waits for a change (section 4). */
export const canSaveDraft = (
  draft: LogDraft,
  { isNewLog, isChanged }: { isNewLog: boolean; isChanged: boolean },
): boolean => draft.sets.length > 0 && (isNewLog || isChanged);
