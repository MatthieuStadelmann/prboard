import type { Log } from '@/domain/logs';
import {
  canSaveDraft,
  changeFillKg,
  changePercent,
  changeSchemeReps,
  changeSet,
  changeSetCount,
  createLogDraft,
  draftFromLog,
  hasChanged,
  LogDraft,
  markLastSetAmrap,
  pickPercentToSave,
  switchMode,
} from './logDraft';

const squat = { oneRepMaxKg: 140, barKg: 20 as const };
const weights = (draft: LogDraft) => draft.sets.map((set) => set.weightKg);

const newSquatLog = () =>
  createLogDraft({
    today: '2026-12-01',
    percentBase: squat,
    equipment: 'barbell',
    emptyBarKg: 20,
    startsWithAmrap: false,
  });

describe('createLogDraft', () => {
  it('pre-fills 3 × 5 @ 75 %, dated today, in "%"', () => {
    expect(newSquatLog()).toEqual({
      date: '2026-12-01',
      note: '',
      mode: 'percent',
      reps: 5,
      percent: 75,
      fillKg: 105,
      sets: [
        { weightKg: 105, reps: 5, isAmrap: false },
        { weightKg: 105, reps: 5, isAmrap: false },
        { weightKg: 105, reps: 5, isAmrap: false },
      ],
    });
  });

  it('starts in kg at the bar with no 1RM, at +0 for pull-ups (section 4)', () => {
    const base = { today: '2026-12-01', percentBase: null, emptyBarKg: 15 as const };
    expect(createLogDraft({ ...base, equipment: 'barbell', startsWithAmrap: false }).mode).toBe(
      'kg',
    );
    expect(
      weights(createLogDraft({ ...base, equipment: 'barbell', startsWithAmrap: false })),
    ).toEqual([15, 15, 15]);
    expect(
      weights(createLogDraft({ ...base, equipment: 'bodyweight', startsWithAmrap: false })),
    ).toEqual([0, 0, 0]);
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
    draft = changeSet(draft, 0, { weightKg: 115, reps: 4, isAmrap: false });
    draft = changePercent(draft, 82, squat);
    expect(draft.sets).toEqual([
      { weightKg: 115, reps: 4, isAmrap: false },
      { weightKg: 115, reps: 5, isAmrap: false },
      { weightKg: 115, reps: 5, isAmrap: false },
    ]);
  });
});

describe('changeSet', () => {
  it('changes only that set: set 1 to 114 leaves the others at 112.5', () => {
    const draft = changeSet(changePercent(newSquatLog(), 81, squat), 0, {
      weightKg: 114,
      reps: 5,
      isAmrap: false,
    });
    expect(weights(draft)).toEqual([114, 112.5, 112.5]);
  });
});

describe('changeSchemeReps', () => {
  it('gives every set the reps and keeps the weights', () => {
    const draft = changeSchemeReps(
      changeSet(newSquatLog(), 2, { weightKg: 100, reps: 9, isAmrap: false }),
      3,
    );
    expect(draft.sets).toEqual([
      { weightKg: 105, reps: 3, isAmrap: false },
      { weightKg: 105, reps: 3, isAmrap: false },
      { weightKg: 100, reps: 3, isAmrap: false },
    ]);
  });
});

describe('changeSetCount', () => {
  it('adds sets at the scheme weight and reps', () => {
    const draft = changeSetCount(
      changeSet(newSquatLog(), 2, { weightKg: 100, reps: 9, isAmrap: false }),
      4,
    );
    expect(draft.sets[3]).toEqual({ weightKg: 105, reps: 5, isAmrap: false });
    expect(draft.sets[2]).toEqual({ weightKg: 100, reps: 9, isAmrap: false });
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
      { weightKg: 113.5, reps: 5, isAmrap: false },
      { weightKg: 113.5, reps: 9, isAmrap: false },
    ],
    percent: null,
  };

  it('reopens a log with no saved % as a kg log, the box at the first set (S2)', () => {
    expect(draftFromLog(log, squat)).toMatchObject({
      date: '2026-11-29',
      note: 'felt heavy',
      mode: 'kg',
      reps: 5,
      fillKg: 113.5,
      sets: log.sets,
    });
  });

  it('reopens a log with a saved % in "%"', () => {
    const savedAt81: Log = {
      ...log,
      percent: 81,
      sets: [{ weightKg: 112.5, reps: 5, isAmrap: false }],
    };
    expect(draftFromLog(savedAt81, squat)).toMatchObject({ mode: 'percent', percent: 81 });
  });

  it('reopens in kg when the lift has no 1RM any more, whatever was saved', () => {
    expect(draftFromLog({ ...log, percent: 81 }, null).mode).toBe('kg');
  });

  it('shows the % it was saved with, not one worked back (112.5 of 140 would read 80)', () => {
    const savedAt81: Log = {
      ...log,
      percent: 81,
      sets: [{ weightKg: 112.5, reps: 5, isAmrap: false }],
    };
    expect(draftFromLog(savedAt81, squat).percent).toBe(81);
  });

  it('keeps the saved % after a PR moved the 1RM (81 % of 140, now 145)', () => {
    const savedAt81: Log = {
      ...log,
      percent: 81,
      sets: [{ weightKg: 112.5, reps: 5, isAmrap: false }],
    };
    expect(draftFromLog(savedAt81, { oneRepMaxKg: 145, barKg: 20 }).percent).toBe(81);
  });
});

describe('pickPercentToSave', () => {
  it('saves the stepper % when the sets came from it, even if every set was changed by hand', () => {
    const at81 = changePercent(newSquatLog(), 81, squat);
    const allTo120 = [0, 1, 2].reduce(
      (draft, index) => changeSet(draft, index, { weightKg: 120, reps: 5, isAmrap: false }),
      at81,
    );
    expect(weights(allTo120)).toEqual([120, 120, 120]);
    expect(pickPercentToSave(allTo120, squat, null)).toBe(81);
  });

  it('saves no % in kg, even when the % stepper was used before switching', () => {
    const switched = switchMode(changePercent(newSquatLog(), 81, squat), 'kg');
    expect(pickPercentToSave(switched, squat, { percent: 81, sets: switched.sets })).toBeNull();
  });

  describe('without percentages (no 1RM, or a small pull-up one)', () => {
    const set = { weightKg: 10, reps: 5, isAmrap: false };
    const log: Log = {
      id: 'log',
      liftId: 'strictPullUp',
      date: '2026-12-01',
      percent: 90,
      note: '',
      sets: [set, set, set],
    };
    const opened = draftFromLog(log, null);

    it('a new log saves none', () => {
      expect(pickPercentToSave(newSquatLog(), null, null)).toBeNull();
    });

    it('an edited log keeps its %, also when one set is changed by hand', () => {
      expect(pickPercentToSave(opened, null, log)).toBe(90);
      const lastAt5 = changeSet(opened, 2, { ...set, weightKg: 5 });
      expect(pickPercentToSave(lastAt5, null, log)).toBe(90);
    });

    it('an edited log loses its % when the kg box gives every set another weight', () => {
      expect(pickPercentToSave(changeFillKg(opened, 15), null, log)).toBeNull();
    });
  });
});

describe('switchMode', () => {
  // Section 4: switching keeps the sets, both ways.
  it('"%" → kg keeps the sets and the weight the % gave', () => {
    const at81 = changePercent(newSquatLog(), 81, squat);
    const switched = switchMode(at81, 'kg');
    expect(switched.mode).toBe('kg');
    expect(switched.sets).toEqual(at81.sets);
    expect(switched.fillKg).toBe(112.5);
  });

  it('kg → "%" keeps typed weights until the % is changed', () => {
    const typed = changeSet(switchMode(newSquatLog(), 'kg'), 1, {
      weightKg: 100,
      reps: 5,
      isAmrap: false,
    });
    const back = switchMode(typed, 'percent');
    expect(weights(back)).toEqual([105, 100, 105]);
    expect(weights(changePercent(back, 80, squat))).toEqual([112.5, 112.5, 112.5]);
  });

  it('logs a build in kg: 90 × 3, 100 × 3, 105 × 2, with no %', () => {
    const bench = { oneRepMaxKg: 110, barKg: 20 as const };
    let draft = switchMode(
      createLogDraft({
        today: '2026-12-06',
        percentBase: bench,
        equipment: 'barbell',
        emptyBarKg: 20,
        startsWithAmrap: false,
      }),
      'kg',
    );
    draft = changeSchemeReps(changeFillKg(draft, 90), 3);
    draft = changeSet(draft, 1, { weightKg: 100, reps: 3, isAmrap: false });
    draft = changeSet(draft, 2, { weightKg: 105, reps: 2, isAmrap: false });
    expect(draft.sets).toEqual([
      { weightKg: 90, reps: 3, isAmrap: false },
      { weightKg: 100, reps: 3, isAmrap: false },
      { weightKg: 105, reps: 2, isAmrap: false },
    ]);
    expect(pickPercentToSave(draft, bench, null)).toBeNull();
  });
});

describe('hasChanged', () => {
  it('is false until something the log stores changes', () => {
    const draft = newSquatLog();
    expect(hasChanged(draft, { ...draft })).toBe(false);
    expect(hasChanged(draft, { ...draft, note: 'belt' })).toBe(true);
    expect(hasChanged(draft, { ...draft, date: '2026-11-30' })).toBe(true);
    expect(hasChanged(draft, changeSet(draft, 0, { weightKg: 105, reps: 4, isAmrap: false }))).toBe(
      true,
    );
    expect(hasChanged(draft, changeSetCount(draft, 2))).toBe(true);
    expect(hasChanged(draft, switchMode(draft, 'kg'))).toBe(true);
  });

  it('counts a % change, even one that leaves every weight the same (140: 82 and 83 % are both 115)', () => {
    const at82 = changePercent(newSquatLog(), 82, squat);
    const at83 = changePercent(at82, 83, squat);
    expect(weights(at83)).toEqual(weights(at82));
    expect(hasChanged(at82, at83)).toBe(true);
  });
});

describe('canSaveDraft', () => {
  it('saves a new log as it was pre-filled', () => {
    expect(canSaveDraft(newSquatLog(), { isNewLog: true, isChanged: false })).toBe(true);
  });

  it('waits for a change on a saved log, and waits again once it is undone', () => {
    const start = newSquatLog();
    const canSaveEdit = (draft: LogDraft) =>
      canSaveDraft(draft, { isNewLog: false, isChanged: hasChanged(start, draft) });
    const fewerSets = changeSetCount(start, 2);
    expect(canSaveEdit(start)).toBe(false);
    expect(canSaveEdit(fewerSets)).toBe(true);
    expect(canSaveEdit(changeSetCount(fewerSets, 3))).toBe(false);
  });

  it('never saves a log without a set', () => {
    const empty = changeSetCount(newSquatLog(), 0);
    expect(canSaveDraft(empty, { isNewLog: true, isChanged: true })).toBe(false);
  });
});

describe('Last set AMRAP', () => {
  const marks = (draft: LogDraft) => draft.sets.map((set) => set.isAmrap);

  it('a new log starts on when the latest log ended on an AMRAP, else off', () => {
    const following = createLogDraft({
      today: '2026-12-01',
      percentBase: squat,
      equipment: 'barbell',
      emptyBarKg: 20,
      startsWithAmrap: true,
    });
    expect(marks(following)).toEqual([false, false, true]);
    expect(marks(newSquatLog())).toEqual([false, false, false]);
  });

  it('marks only the last set, and unmarks it; weights and reps stay', () => {
    const on = markLastSetAmrap(changePercent(newSquatLog(), 85, squat), true);
    expect(marks(on)).toEqual([false, false, true]);
    expect(weights(on)).toEqual([120, 120, 120]);
    expect(marks(markLastSetAmrap(on, false))).toEqual([false, false, false]);
  });

  it('moves to the new last set when sets are added or removed', () => {
    const on = markLastSetAmrap(newSquatLog(), true);
    expect(marks(changeSetCount(on, 4))).toEqual([false, false, false, true]);
    expect(marks(changeSetCount(on, 2))).toEqual([false, true]);
    expect(marks(changeSetCount(newSquatLog(), 4))).toEqual([false, false, false, false]);
  });

  it('stays through a new %, new reps and a set changed by hand', () => {
    let draft = markLastSetAmrap(newSquatLog(), true);
    draft = changePercent(draft, 85, squat);
    draft = changeSchemeReps(draft, 3);
    draft = changeSet(draft, 2, { ...draft.sets[2], reps: 8 });
    expect(marks(draft)).toEqual([false, false, true]);
  });

  it('switching it is a change: leaving asks "Discard this log?"', () => {
    const start = newSquatLog();
    expect(hasChanged(start, markLastSetAmrap(start, true))).toBe(true);
  });
});
