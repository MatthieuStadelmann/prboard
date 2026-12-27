// Rules: docs/requirements.md, section 4 (typed sets, reps and %).
import type { PercentBase } from '@/domain/loads';
import {
  changePercent,
  changeSchemeReps,
  changeSet,
  changeSetCount,
  type LogDraft,
  SCHEME_LIMITS,
} from './logDraft';

/** The scheme's sets, reps or %, or one set's own reps (by its index). */
export type TypedCountField = keyof typeof SCHEME_LIMITS | { repsOfSet: number };

const limitsOf = (field: TypedCountField) =>
  typeof field === 'string' ? SCHEME_LIMITS[field] : SCHEME_LIMITS.reps;

const readTypedCount = (text: string, field: TypedCountField): number | null => {
  const trimmed = text.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const count = Number(trimmed);
  const { min, max } = limitsOf(field);
  return count >= min && count <= max ? count : null;
};

const readCount = (draft: LogDraft, field: TypedCountField): number => {
  if (typeof field !== 'string') return draft.sets[field.repsOfSet].reps;
  return field === 'sets' ? draft.sets.length : draft[field];
};

const changeCount = (
  draft: LogDraft,
  field: TypedCountField,
  count: number,
  percentBase: PercentBase | null,
): LogDraft => {
  if (typeof field !== 'string') return changeSet(draft, field.repsOfSet, { reps: count });
  if (field === 'sets') return changeSetCount(draft, count);
  if (field === 'reps') return changeSchemeReps(draft, count);
  return percentBase ? changePercent(draft, count, percentBase) : draft;
};

/**
 * The draft while a count is being typed, always worked out from `start`, the draft when
 * typing began: "10" sets passes through "1" without losing sets 2 and 3, and a text that
 * isn't a count in range ("99" reps, "8" on the way to "81" %) gives `start` back.
 */
export const applyTypedCount = (
  start: LogDraft,
  field: TypedCountField,
  text: string,
  percentBase: PercentBase | null,
): LogDraft => {
  const count = readTypedCount(text, field);
  return count === null || count === readCount(start, field)
    ? start
    : changeCount(start, field, count, percentBase);
};

/** The day and the note can change while a count is being typed: they stay as they are now. */
export const mergeTypedCounts = (current: LogDraft, typed: LogDraft): LogDraft => ({
  ...typed,
  date: current.date,
  note: current.note,
});

/** Whether leaving the field with this text shows the range. Empty is just no change. */
export const isTypedCountRefused = (text: string, field: TypedCountField): boolean =>
  text.trim() !== '' && readTypedCount(text, field) === null;
