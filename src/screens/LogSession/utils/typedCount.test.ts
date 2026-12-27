import { changeSet, createLogDraft, type LogDraft } from './logDraft';
import {
  applyTypedCount,
  isTypedCountRefused,
  mergeTypedCounts,
  type TypedCountField,
} from './typedCount';

const squat = { oneRepMaxKg: 140, barKg: 20 as const };

/** 3 × 5 @ 75 % of 140 (105), set 2 changed by hand to 100 × 4. */
const handEdited = (): LogDraft =>
  changeSet(
    createLogDraft({
      today: '2026-12-27',
      percentBase: squat,
      equipment: 'barbell',
      emptyBarKg: 20,
      startsWithAmrap: true,
    }),
    1,
    { weightKg: 100, reps: 4 },
  );

const summarize = (draft: LogDraft) =>
  draft.sets.map(({ weightKg, reps }) => `${weightKg} × ${reps}`);

describe('applyTypedCount', () => {
  it('changes only the typed set’s reps', () => {
    const draft = applyTypedCount(handEdited(), { repsOfSet: 2 }, '12', squat);
    expect(summarize(draft)).toEqual(['105 × 5', '100 × 4', '105 × 12']);
  });

  it('gives every set the scheme’s typed reps', () => {
    const draft = applyTypedCount(handEdited(), 'reps', '3', squat);
    expect(summarize(draft)).toEqual(['105 × 3', '100 × 3', '105 × 3']);
  });

  it('refills every weight from the typed %', () => {
    const draft = applyTypedCount(handEdited(), 'percent', '81', squat);
    expect(draft.percent).toBe(81);
    expect(summarize(draft)).toEqual(['112.5 × 5', '112.5 × 4', '112.5 × 5']);
  });

  it('keeps hand-edited sets and moves the AMRAP when "10" sets passes through "1"', () => {
    const start = handEdited();
    expect(applyTypedCount(start, 'sets', '1', squat).sets).toHaveLength(1);
    const draft = applyTypedCount(start, 'sets', '10', squat);
    expect(draft.sets).toHaveLength(10);
    expect(summarize(draft)[1]).toBe('100 × 4');
    expect(draft.sets.map((set) => set.isAmrap).indexOf(true)).toBe(9);
  });

  it.each<[TypedCountField, string]>([
    ['percent', '8'], // on the way to 81
    ['percent', '75'], // the % already there: hand edits stay
    ['percent', '101'],
    ['reps', '99'],
    [{ repsOfSet: 1 }, '99'], // not the 9 on the way to it
    [{ repsOfSet: 1 }, '0'],
    ['sets', '11'],
    ['sets', ''],
    ['reps', '5.5'],
  ])('leaves the log as it was: %p typed %p', (field, text) => {
    const start = handEdited();
    expect(applyTypedCount(start, field, text, squat)).toBe(start);
  });
});

describe('mergeTypedCounts', () => {
  it('keeps a day picked between two digits', () => {
    const start = handEdited();
    const current = {
      ...applyTypedCount(start, 'reps', '1', squat),
      date: '2026-12-24',
      note: 'heavy',
    };
    const draft = mergeTypedCounts(current, applyTypedCount(start, 'reps', '12', squat));
    expect(draft.date).toBe('2026-12-24');
    expect(draft.note).toBe('heavy');
    expect(draft.reps).toBe(12);
  });
});

describe('isTypedCountRefused', () => {
  it.each<[TypedCountField, string, boolean]>([
    ['sets', '1', false],
    ['sets', '10', false],
    ['sets', '11', true],
    ['reps', '0', true],
    ['reps', '30', false],
    ['reps', '31', true],
    ['percent', '29', true],
    ['percent', '30', false],
    ['percent', '100', false],
    ['percent', '101', true],
    [{ repsOfSet: 0 }, '31', true],
    [{ repsOfSet: 0 }, '5,5', true],
    [{ repsOfSet: 0 }, '', false],
  ])('%p typed %p → %p', (field, text, expected) => {
    expect(isTypedCountRefused(text, field)).toBe(expected);
  });
});
