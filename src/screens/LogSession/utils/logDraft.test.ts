import type { Log } from '@/domain/logs';
import {
  changeFillKg,
  changePercent,
  changeSchemeReps,
  changeSet,
  changeSetCount,
  createLogDraft,
  draftFromLog,
  hasChanged,
  LogDraft,
} from './logDraft';

const squat = { oneRepMaxKg: 140, barKg: 20 as const };
const weights = (draft: LogDraft) => draft.sets.map((set) => set.weightKg);

const newSquatLog = () =>
  createLogDraft({
    today: '2026-12-01',
    percentBase: squat,
    equipment: 'barbell',
    emptyBarKg: 20,
  });

describe('createLogDraft', () => {
  it('pre-fills 3 × 5 @ 75 %, dated today', () => {
    expect(newSquatLog()).toEqual({
      date: '2026-12-01',
      note: '',
      reps: 5,
      percent: 75,
      fillKg: 105,
      sets: [
        { weightKg: 105, reps: 5 },
        { weightKg: 105, reps: 5 },
        { weightKg: 105, reps: 5 },
      ],
    });
  });

  it('starts at the bar with no 1RM, at +0 for pull-ups (section 4)', () => {
    const base = { today: '2026-12-01', percentBase: null, emptyBarKg: 15 as const };
    expect(weights(createLogDraft({ ...base, equipment: 'barbell' }))).toEqual([15, 15, 15]);
    expect(weights(createLogDraft({ ...base, equipment: 'bodyweight' }))).toEqual([0, 0, 0]);
  });
});

describe('changePercent', () => {
  // Requirements section 4, pre-fill cases.
  it('fills every set: 3 × 5 @ 81 % of 140 → 112.5', () => {
    expect(weights(changePercent(newSquatLog(), 81, squat))).toEqual([112.5, 112.5, 112.5]);
  });

  it('gives the same bar for 82 % and 83 % of 140', () => {
    expect(weights(changePercent(newSquatLog(), 82, squat))).toEqual([115, 115, 115]);
    expect(weights(changePercent(newSquatLog(), 83, squat))).toEqual([115, 115, 115]);
  });

  it('refills sets changed by hand, and keeps the reps', () => {
    let draft = changePercent(newSquatLog(), 81, squat);
    draft = changeSet(draft, 0, { weightKg: 115, reps: 4 });
    draft = changePercent(draft, 82, squat);
    expect(draft.sets).toEqual([
      { weightKg: 115, reps: 4 },
      { weightKg: 115, reps: 5 },
      { weightKg: 115, reps: 5 },
    ]);
  });

  it('works on the belt for pull-ups: 2 × 3 @ 80 % of +20 → +16', () => {
    let draft = createLogDraft({
      today: '2026-12-01',
      percentBase: { oneRepMaxKg: 20, barKg: null },
      equipment: 'bodyweight',
      emptyBarKg: 20,
    });
    draft = changeSetCount(draft, 2);
    draft = changePercent(draft, 80, { oneRepMaxKg: 20, barKg: null });
    expect(weights(draft)).toEqual([16, 16]);
  });
});

describe('changeSet', () => {
  it('changes only that set: set 1 to 114 leaves the others at 112.5', () => {
    const draft = changeSet(changePercent(newSquatLog(), 81, squat), 0, {
      weightKg: 114,
      reps: 5,
    });
    expect(weights(draft)).toEqual([114, 112.5, 112.5]);
  });
});

describe('changeSchemeReps', () => {
  it('gives every set the reps and keeps the weights', () => {
    const draft = changeSchemeReps(changeSet(newSquatLog(), 2, { weightKg: 100, reps: 9 }), 3);
    expect(draft.sets).toEqual([
      { weightKg: 105, reps: 3 },
      { weightKg: 105, reps: 3 },
      { weightKg: 100, reps: 3 },
    ]);
  });
});

describe('changeSetCount', () => {
  it('adds sets at the scheme weight and reps', () => {
    const draft = changeSetCount(changeSet(newSquatLog(), 2, { weightKg: 100, reps: 9 }), 4);
    expect(draft.sets[3]).toEqual({ weightKg: 105, reps: 5 });
    expect(draft.sets[2]).toEqual({ weightKg: 100, reps: 9 });
  });

  it('drops the last sets', () => {
    expect(changeSetCount(newSquatLog(), 1).sets).toHaveLength(1);
  });
});

describe('changeFillKg', () => {
  it('sets every weight by hand when there is no 1RM', () => {
    expect(weights(changeFillKg(newSquatLog(), 60))).toEqual([60, 60, 60]);
  });
});

describe('draftFromLog', () => {
  const log: Log = {
    id: 'log-1',
    liftId: 'lift-1',
    date: '2026-11-29',
    note: 'felt heavy',
    sets: [
      { weightKg: 113.5, reps: 5 },
      { weightKg: 113.5, reps: 9 },
    ],
  };

  it('works the % back from the first set (113.5 of 140 → 81 %)', () => {
    expect(draftFromLog(log, squat)).toMatchObject({
      date: '2026-11-29',
      note: 'felt heavy',
      reps: 5,
      percent: 81,
      fillKg: 113.5,
      sets: log.sets,
    });
  });

  it('falls back to 75 % without a 1RM', () => {
    expect(draftFromLog(log, null).percent).toBe(75);
  });
});

describe('hasChanged', () => {
  it('is false until something the log stores changes', () => {
    const draft = newSquatLog();
    expect(hasChanged(draft, { ...draft })).toBe(false);
    expect(hasChanged(draft, { ...draft, note: 'belt' })).toBe(true);
    expect(hasChanged(draft, { ...draft, date: '2026-11-30' })).toBe(true);
    expect(hasChanged(draft, changeSet(draft, 0, { weightKg: 105, reps: 4 }))).toBe(true);
    expect(hasChanged(draft, changeSetCount(draft, 2))).toBe(true);
  });
});
