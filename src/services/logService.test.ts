import type { Database } from '@/db/database';
import { listLifts } from '@/db/liftsRepository';
import { addOneRepMax, getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import { createTestDatabase } from '@/db/testing/createTestDatabase';
import type { LoggedSet } from '@/domain/logs';
import { saveAmrapEstimate } from './amrapService';
import { saveTypedOneRepMax, setUpLifts } from './liftService';
import {
  acceptPrOffer,
  deleteLog,
  didLatestLogEndOnAmrap,
  getLog,
  listLiftSessions,
  previewLogDeletion,
  saveEditedLog,
  saveNewLog,
} from './logService';
import { saveBodyweight } from './profileService';
import {
  createLogServiceTestDatabase,
  currentKg,
  saveLogAndAcceptPr,
  sets,
} from './testing/createLogServiceTestDatabase';

let db: Database;
let backSquatId: string;
let pullUpId: string;

beforeEach(async () => {
  ({ db, backSquatId, pullUpId } = await createLogServiceTestDatabase());
});

/** 140 tested, then 145 × 1 on 29 Nov, accepted. */
const logPr145 = () =>
  saveLogAndAcceptPr(db, {
    liftId: backSquatId,
    date: '2026-11-29',
    note: 'felt heavy, belt',
    percent: null,
    sets: sets([145, 1]),
  });

describe('saveNewLog', () => {
  it('keeps the % picked, as picked: 81, not the 80 the sets would read back as', async () => {
    const { log } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-20',
      note: '',
      percent: 81,
      sets: sets([112.5, 5], [112.5, 5], [120, 5]),
    });

    expect((await getLog(db, log.id))?.percent).toBe(81);
  });

  it('a log saved before the % was stored reads back with none', async () => {
    const { log } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-20',
      note: '',
      percent: 81,
      sets: sets([112.5, 5]),
    });
    await db.runAsync('UPDATE logs SET percent = NULL WHERE id = ?', [log.id]);

    expect((await getLog(db, log.id))?.percent).toBeNull();
  });

  it('refuses a % outside 1 to 100 (a bug in our code)', async () => {
    const save = (percent: number) =>
      saveNewLog(db, {
        liftId: backSquatId,
        date: '2026-11-20',
        note: '',
        percent,
        sets: sets([100, 5]),
      });

    await expect(save(101)).rejects.toThrow(/CHECK constraint/);
    await expect(save(0)).rejects.toThrow(/CHECK constraint/);
  });

  it('saves the sets in order and offers a heavier single, without changing the 1RM yet', async () => {
    const { log, prOffer } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([113.5, 5], [145, 1], [113.5, 9]),
    });

    expect(prOffer).toEqual({ kind: 'newOneRepMax', oneRepMax: { kg: 145, source: 'tested' } });
    expect((await getLog(db, log.id))?.sets).toEqual(sets([113.5, 5], [145, 1], [113.5, 9]));
    expect(await currentKg(db, backSquatId)).toBe(140);
  });

  it('offers a first 1RM for a lift without one', async () => {
    await saveBodyweight(db, 80);
    const { prOffer } = await saveNewLog(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([16, 3], [16, 3], [0, 9]),
    });
    expect(prOffer).toEqual({
      kind: 'firstOneRepMax',
      oneRepMax: { kg: 25.5, source: 'estimated' },
      fromSet: { weightKg: 16, reps: 3, isAmrap: false },
    });
  });

  it('compares a backdated log with today’s 1RM', async () => {
    await logPr145();
    const { prOffer } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-15',
      note: '',
      percent: null,
      sets: sets([143, 1]),
    });
    expect(prOffer).toBeNull();
  });

  it('refuses a log with no sets, and saves nothing', async () => {
    await expect(
      saveNewLog(db, {
        liftId: backSquatId,
        date: '2026-11-29',
        note: '',
        sets: [],
        percent: null,
      }),
    ).rejects.toThrow('at least one set');
    expect(await listLiftSessions(db, backSquatId)).toEqual([]);
  });
});

describe('acceptPrOffer', () => {
  it('makes the offer the current 1RM, dated and linked to the log', async () => {
    const log = await logPr145();
    expect(await getCurrentOneRepMax(db, backSquatId)).toMatchObject({
      kg: 145,
      source: 'tested',
      date: '2026-11-29',
      logId: log.id,
    });
  });

  it('a backdated PR becomes current, with its own date', async () => {
    await logPr145();
    await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-15',
      note: '',
      percent: null,
      sets: sets([148, 1]),
    });
    expect(await getCurrentOneRepMax(db, backSquatId)).toMatchObject({
      kg: 148,
      date: '2026-11-15',
    });
  });

  it('a single that hits an estimated 1RM adds a tested row with the same kilos', async () => {
    await addOneRepMax(
      db,
      {
        liftId: pullUpId,
        kg: 10,
        source: 'estimated',
        date: '2026-10-12',
        logId: null,
      },
      new Date().toISOString(),
    );
    const { log, prOffer } = await saveNewLog(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([10, 1]),
    });
    expect(prOffer).toEqual({
      kind: 'heaviestSingle',
      oneRepMax: { kg: 10, source: 'tested' },
      previousSingleKg: null,
      estimatedKg: 10,
    });

    await acceptPrOffer(db, log, prOffer!);
    expect(await getCurrentOneRepMax(db, pullUpId)).toMatchObject({ kg: 10, source: 'tested' });
  });
});

describe('saveEditedLog', () => {
  it('sets edited 145 → 142: the 145 is removed and 142 is offered', async () => {
    const log = await logPr145();
    const { prOffer, comparedOneRepMaxKg } = await saveEditedLog(db, log.id, {
      ...log,
      sets: sets([142, 1]),
    });

    expect(prOffer).toEqual({ kind: 'newOneRepMax', oneRepMax: { kg: 142, source: 'tested' } });
    // Checked against 140, not the 145 the edit removed: "Your 1RM was 140 kg."
    expect(comparedOneRepMaxKg).toBe(140);
    expect(await currentKg(db, backSquatId)).toBe(140);
    expect((await getLog(db, log.id))?.sets).toEqual(sets([142, 1]));
  });

  it('sets edited 145 → 138: no offer, the 1RM is back to 140', async () => {
    const log = await logPr145();
    const { prOffer } = await saveEditedLog(db, log.id, { ...log, sets: sets([138, 1]) });

    expect(prOffer).toBeNull();
    expect(await currentKg(db, backSquatId)).toBe(140);
  });

  it('only the note edited: the 145 stays and there is no sheet', async () => {
    const log = await logPr145();
    const { prOffer } = await saveEditedLog(db, log.id, { ...log, note: 'felt heavy, no belt' });

    expect(prOffer).toBeNull();
    expect(await currentKg(db, backSquatId)).toBe(145);
    expect((await getLog(db, log.id))?.note).toBe('felt heavy, no belt');
  });

  it('only the % edited: it is saved, the 145 stays and there is no sheet', async () => {
    const log = await logPr145();
    const { prOffer } = await saveEditedLog(db, log.id, { ...log, percent: 100 });

    expect(prOffer).toBeNull();
    expect(await currentKg(db, backSquatId)).toBe(145);
    expect((await getLog(db, log.id))?.percent).toBe(100);
  });

  it('only the date edited: the 1RM it set moves to the new date', async () => {
    const log = await logPr145();
    await saveEditedLog(db, log.id, { ...log, date: '2026-11-28' });

    expect(await getCurrentOneRepMax(db, backSquatId)).toMatchObject({
      kg: 145,
      date: '2026-11-28',
    });
  });

  it('an old 138 × 1 edited up to 142 × 1 offers the PR', async () => {
    const { log } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-20',
      note: '',
      percent: null,
      sets: sets([138, 1]),
    });
    const { prOffer } = await saveEditedLog(db, log.id, { ...log, sets: sets([142, 1]) });
    expect(prOffer).toEqual({ kind: 'newOneRepMax', oneRepMax: { kg: 142, source: 'tested' } });
  });

  describe('while the set that earned the 1RM is still there', () => {
    const withAmrap = (...pairs: [number, number][]) =>
      sets(...pairs).map((set, index) => ({ ...set, isAmrap: index === pairs.length - 1 }));

    const logAndAccept = (logged: LoggedSet[], liftId = backSquatId) =>
      saveLogAndAcceptPr(db, {
        liftId,
        date: '2026-11-29',
        note: '',
        percent: null,
        sets: logged,
      });

    const noSheet = { prOffer: null, amrapOffer: null };

    it('"Last set AMRAP" switched on, then off: the 145 stays, no sheet', async () => {
      const log = await logPr145();
      expect(await saveEditedLog(db, log.id, { ...log, sets: withAmrap([145, 1]) })).toMatchObject(
        noSheet,
      );
      expect(await currentKg(db, backSquatId)).toBe(145);

      expect(await saveEditedLog(db, log.id, log)).toMatchObject(noSheet);
      expect(await currentKg(db, backSquatId)).toBe(145);
    });

    it('another set corrected, and the date: the 145 stays and moves to the new date', async () => {
      const log = await logAndAccept(sets([100, 5], [145, 1]));
      const saved = await saveEditedLog(db, log.id, {
        ...log,
        date: '2026-11-28',
        sets: sets([100, 3], [145, 1]),
      });
      expect(saved).toMatchObject(noSheet);
      expect(await getCurrentOneRepMax(db, backSquatId)).toMatchObject({
        kg: 145,
        date: '2026-11-28',
      });
    });

    it('a 150 × 1 added: offered against 145, which stays until the yes', async () => {
      const log = await logPr145();
      const { prOffer, comparedOneRepMaxKg } = await saveEditedLog(db, log.id, {
        ...log,
        sets: sets([145, 1], [150, 1]),
      });
      expect(prOffer).toEqual({ kind: 'newOneRepMax', oneRepMax: { kg: 150, source: 'tested' } });
      expect(comparedOneRepMaxKg).toBe(145);
      expect(await currentKg(db, backSquatId)).toBe(145);

      await acceptPrOffer(db, log, prOffer!);
      expect(await currentKg(db, backSquatId)).toBe(150);
      expect(await previewLogDeletion(db, log.id)).toEqual({ removedKg: 150, restoredKg: 140 });
      await deleteLog(db, log.id);
      expect(await currentKg(db, backSquatId)).toBe(140);
    });

    it('a later 1RM stays the current one', async () => {
      const log = await logAndAccept(sets([100, 5], [145, 1]));
      await logAndAccept(sets([150, 1]));
      const saved = await saveEditedLog(db, log.id, { ...log, sets: sets([100, 3], [145, 1]) });
      expect(saved).toMatchObject(noSheet);
      expect(await currentKg(db, backSquatId)).toBe(150);
    });

    it('a first 1RM: the switch changes nothing, a better set is offered', async () => {
      await saveBodyweight(db, 80);
      const log = await logAndAccept(sets([16, 1], [16, 3]), pullUpId); // 25.5 estimated
      const marked = withAmrap([16, 1], [16, 3]);
      expect(await saveEditedLog(db, log.id, { ...log, sets: marked })).toMatchObject(noSheet);
      expect(await currentKg(db, pullUpId)).toBe(25.5);

      const { prOffer } = await saveEditedLog(db, log.id, {
        ...log,
        sets: sets([16, 1], [16, 3], [20, 3]),
      });
      expect(prOffer).toMatchObject({
        kind: 'firstOneRepMax',
        oneRepMax: { kg: 30, source: 'estimated' },
      });
      expect(await currentKg(db, pullUpId)).toBe(25.5);
    });

    it.each([
      ['changed', 90],
      ['not known anymore', null],
    ])('a pull-up 1RM stays with its set when the bodyweight is %s', async (_, bodyweightKg) => {
      await saveBodyweight(db, 80);
      const log = await logAndAccept(sets([0, 5], [10, 3]), pullUpId); // 19 estimated
      await saveBodyweight(db, bodyweightKg);

      const corrected = sets([0, 4], [10, 3]);
      expect(await saveEditedLog(db, log.id, { ...log, sets: corrected })).toMatchObject(noSheet);
      expect(await currentKg(db, pullUpId)).toBe(19);

      await saveEditedLog(db, log.id, { ...log, sets: sets([0, 4], [5, 3]) });
      expect(await getCurrentOneRepMax(db, pullUpId)).toBeNull();
    });

    it('the AMRAP the PR sheet silenced stays quiet; switched on now, it asks', async () => {
      const quiet = await logAndAccept(withAmrap([100, 5], [145, 1], [120, 8]));
      expect(
        await saveEditedLog(db, quiet.id, {
          ...quiet,
          sets: withAmrap([100, 3], [145, 1], [120, 8]),
        }),
      ).toMatchObject(noSheet);

      const unmarked = await logAndAccept(sets([146, 1], [122.5, 8]));
      const { prOffer, amrapOffer } = await saveEditedLog(db, unmarked.id, {
        ...unmarked,
        sets: withAmrap([146, 1], [122.5, 8]),
      });
      expect(prOffer).toBeNull();
      expect(amrapOffer).toMatchObject({ currentKg: 146 });
      expect(await currentKg(db, backSquatId)).toBe(146);
    });

    it('a 1RM from the AMRAP sheet stays until that AMRAP changes', async () => {
      const logged = withAmrap([120, 5], [120, 8]);
      const { log } = await saveNewLog(db, {
        liftId: backSquatId,
        date: '2026-11-29',
        note: '',
        percent: null,
        sets: logged,
      });
      await saveAmrapEstimate(db, log, 145);

      const corrected = withAmrap([120, 4], [120, 8]);
      expect(await saveEditedLog(db, log.id, { ...log, sets: corrected })).toMatchObject(noSheet);
      expect(await currentKg(db, backSquatId)).toBe(145);

      await saveEditedLog(db, log.id, { ...log, sets: sets([120, 4], [120, 8]) });
      expect(await currentKg(db, backSquatId)).toBe(140);
    });
  });

  it('refuses an edit that removes every set, and changes nothing', async () => {
    const log = await logPr145();
    await expect(saveEditedLog(db, log.id, { ...log, sets: [] })).rejects.toThrow(
      'at least one set',
    );
    expect(await currentKg(db, backSquatId)).toBe(145);
  });
});

describe('deleting a log', () => {
  it('previews and deletes a PR log: the previous 1RM comes back', async () => {
    const log = await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([145, 1]),
    });
    expect(await previewLogDeletion(db, log.id)).toEqual({ removedKg: 145, restoredKg: 140 });

    await deleteLog(db, log.id);
    expect(await currentKg(db, backSquatId)).toBe(140);
    expect(await getLog(db, log.id)).toBeNull();
  });

  it('deleting the log that set the only 1RM leaves the lift without one', async () => {
    await saveBodyweight(db, 80);
    const log = await saveLogAndAcceptPr(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([16, 3]),
    });
    expect(await previewLogDeletion(db, log.id)).toEqual({ removedKg: 25.5, restoredKg: null });

    await deleteLog(db, log.id);
    expect(await getCurrentOneRepMax(db, pullUpId)).toBeNull();
  });

  it('no preview when the log set no 1RM, or a later one replaced it', async () => {
    const plain = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-11-26',
      note: '',
      percent: null,
      sets: sets([112.5, 5]),
    });
    expect(await previewLogDeletion(db, plain.log.id)).toBeNull();

    const first = await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([145, 1]),
    });
    await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-12-01',
      note: '',
      percent: null,
      sets: sets([150, 1]),
    });
    expect(await previewLogDeletion(db, first.id)).toBeNull();
  });
});

describe('listLiftSessions', () => {
  it("newest date first, same date saved last first, with the badge and the log's set", async () => {
    const log = (date: string, note: string, ...pairs: [number, number][]) =>
      saveNewLog(db, { liftId: backSquatId, date, note, sets: sets(...pairs), percent: null });

    await log('2026-11-19', 'oldest', [130, 1]);
    await log('2026-11-26', '', [112.5, 5], [112.5, 5]);
    const deleted = await log('2026-11-30', 'deleted', [100, 5]);
    await deleteLog(db, deleted.log.id);
    const pr = await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([145, 1]),
    });
    await log('2026-11-29', 'saved last', [110, 3], [115, 2], [115, 1]);

    expect(await listLiftSessions(db, backSquatId)).toEqual([
      expect.objectContaining({
        date: '2026-11-29',
        note: 'saved last',
        set: { weightKg: 115, reps: 2, isAmrap: false }, // the first 2RM and 3RM: the 2RM shows
        recordReps: 2,
      }),
      expect.objectContaining({
        id: pr.id,
        set: { weightKg: 145, reps: 1, isAmrap: false },
        recordReps: 1,
      }),
      expect.objectContaining({
        date: '2026-11-26',
        set: { weightKg: 112.5, reps: 5, isAmrap: false }, // the deleted 100 × 5 doesn't count
        recordReps: 5,
      }),
      expect.objectContaining({
        date: '2026-11-19',
        note: 'oldest',
        set: { weightKg: 130, reps: 1, isAmrap: false },
        recordReps: null,
      }),
    ]);
  });

  it('a lift with no logs has no rows', async () => {
    expect(await listLiftSessions(db, backSquatId)).toEqual([]);
  });

  it('returns every log, however many', async () => {
    for (const day of ['01', '02', '03', '04', '05']) {
      await saveNewLog(db, {
        liftId: backSquatId,
        date: `2026-11-${day}`,
        note: '',
        sets: sets([100, 5]),
        percent: null,
      });
    }
    const dates = (await listLiftSessions(db, backSquatId)).map((row) => row.date);
    expect(dates).toEqual(['2026-11-05', '2026-11-04', '2026-11-03', '2026-11-02', '2026-11-01']);
  });
});

// Requirements sections 5 and 7: the red badge sits on the heaviest single, the 1RM is
// what the user saved. The deadlift of 5 Dec, step by step.
describe('the PR is the heaviest single', () => {
  let deadliftId: string;

  beforeEach(async () => {
    db = await createTestDatabase();
    await setUpLifts(db, { visibleKeys: ['deadlift'], oneRepMaxes: [], today: '2026-12-01' });
    deadliftId = (await listLifts(db))[0].id;
  });

  const log = (date: string, ...pairs: [number, number][]) =>
    saveNewLog(db, { liftId: deadliftId, date, note: '', percent: null, sets: sets(...pairs) });
  /** Which logs carry the red badge, newest first, as their set: `['120 × 1']`. */
  const badged = async () =>
    (await listLiftSessions(db, deadliftId))
      .filter((summary) => summary.recordReps === 1)
      .map((summary) => `${summary.set.weightKg} × ${summary.set.reps}`);

  it('a saved estimate gets no badge, and a stronger multi-rep set brings no sheet', async () => {
    const first = await log('2026-12-05', [116, 8]);
    await acceptPrOffer(db, first.log, first.prOffer!);
    expect(await currentKg(db, deadliftId)).toBe(146.5);

    const stronger = await log('2026-12-05', [120, 8]); // est. 152
    expect(stronger.prOffer).toBeNull();
    expect(await currentKg(db, deadliftId)).toBe(146.5);
    expect(await badged()).toEqual([]);
  });

  it('every new heaviest single below the estimate is offered, and the badge moves even when closed', async () => {
    const first = await log('2026-12-05', [116, 8]);
    await acceptPrOffer(db, first.log, first.prOffer!);

    const technique = await log('2026-12-08', [100, 1], [100, 1]);
    expect(technique.prOffer).toMatchObject({ kind: 'heaviestSingle', previousSingleKg: null });
    expect(await badged()).toEqual(['100 × 1']); // sheet closed: the badge still moves

    const heavier = await log('2026-12-15', [120, 1]);
    expect(heavier.prOffer).toMatchObject({ kind: 'heaviestSingle', previousSingleKg: 100 });
    expect(await badged()).toEqual(['120 × 1']);

    expect((await log('2026-12-22', [115, 1])).prOffer).toBeNull(); // not the heaviest
    expect(await currentKg(db, deadliftId)).toBe(146.5); // nothing accepted

    await acceptPrOffer(db, heavier.log, heavier.prOffer!);
    expect(await getCurrentOneRepMax(db, deadliftId)).toMatchObject({ kg: 120, source: 'tested' });
  });

  it('deleting the log with the badge moves it back; on a tie the first log keeps it', async () => {
    const first = await log('2026-12-05', [140, 1]);
    await acceptPrOffer(db, first.log, first.prOffer!); // 140 tested
    const tie = await log('2026-12-12', [140, 1]);
    expect(tie.prOffer).toBeNull(); // equal is not a PR
    const best = await log('2026-12-19', [150, 1]);
    expect(await badged()).toEqual(['150 × 1']);

    await deleteLog(db, best.log.id);
    const rows = await listLiftSessions(db, deadliftId);
    expect(rows.map((row) => [row.date, row.recordReps === 1])).toEqual([
      ['2026-12-12', false],
      ['2026-12-05', true],
    ]);
  });

  it('a typed tested 1RM holds the PR: no log gets the badge until a single beats it', async () => {
    await saveTypedOneRepMax(db, deadliftId, { kg: 150, source: 'tested' }, '2026-12-01');

    const lighter = await log('2026-12-05', [145, 1]);
    expect(lighter.prOffer).toBeNull();
    expect(await badged()).toEqual([]);

    const heavier = await log('2026-12-12', [155, 1]);
    expect(heavier.prOffer).toEqual({
      kind: 'newOneRepMax',
      oneRepMax: { kg: 155, source: 'tested' },
    });
    expect(await badged()).toEqual(['155 × 1']);
  });

  it('a new typed 1RM replaces the earlier one: a typo fixed with Change stops counting', async () => {
    await saveTypedOneRepMax(db, deadliftId, { kg: 160, source: 'tested' }, '2026-12-01');
    await saveTypedOneRepMax(db, deadliftId, { kg: 150, source: 'tested' }, '2026-12-02');

    const single = await log('2026-12-05', [155, 1]);
    expect(single.prOffer).toEqual({
      kind: 'newOneRepMax',
      oneRepMax: { kg: 155, source: 'tested' },
    });
    expect(await badged()).toEqual(['155 × 1']);
  });

  it('a typed estimate replaces a typed tested 1RM too', async () => {
    await saveTypedOneRepMax(db, deadliftId, { kg: 150, source: 'tested' }, '2026-12-01');
    await saveTypedOneRepMax(db, deadliftId, { kg: 160, source: 'estimated' }, '2026-12-02');

    const single = await log('2026-12-05', [145, 1]);
    expect(single.prOffer).toMatchObject({ kind: 'heaviestSingle', previousSingleKg: null });
    expect(await badged()).toEqual(['145 × 1']);
  });

  it('an edited log is checked without its own old singles', async () => {
    await addOneRepMax(
      db,
      {
        liftId: deadliftId,
        kg: 146.5,
        source: 'estimated',
        date: '2026-12-01',
        logId: null,
      },
      new Date().toISOString(),
    );
    const saved = await log('2026-12-05', [140, 1]);
    const { prOffer } = await saveEditedLog(db, saved.log.id, {
      date: '2026-12-05',
      note: '',
      percent: null,
      sets: sets([142.5, 1]),
    });
    // Compared with its own 140, it would read "Heavier than your 140 kg single."
    expect(prOffer).toMatchObject({ kind: 'heaviestSingle', previousSingleKg: null });
  });
});

// Requirements sections 5 (P10) and 7: a rep record is the heaviest set at 2, 3 or 5
// reps, worked out from the logs; its log gets the ink badge and shows that set.
describe('rep records', () => {
  const log = (date: string, ...pairs: [number, number][]) =>
    saveNewLog(db, { liftId: backSquatId, date, note: '', percent: null, sets: sets(...pairs) });
  /** Each row as `'date badge set'`, newest first: `'2026-12-03 5RM 100 × 5'`. */
  const rows = async () =>
    (await listLiftSessions(db, backSquatId)).map(
      ({ date, recordReps, set }) =>
        `${date} ${recordReps === null ? '-' : `${recordReps}RM`} ${set.weightKg} × ${set.reps}`,
    );

  it('a 5RM log shows the record set, not its heavier single', async () => {
    await log('2026-12-01', [95, 5], [95, 5]);
    await log('2026-12-03', [100, 5], [100, 5], [100, 5], [100, 5], [100, 5], [120, 1]);
    expect(await rows()).toEqual([
      '2026-12-03 5RM 100 × 5', // its 120 × 1 is no PR: the typed 140 holds it
      '2026-12-01 - 95 × 5',
    ]);
  });

  it('a log holding several records shows the fewest reps', async () => {
    await log('2026-12-01', [100, 5], [115, 3], [125, 2]);
    expect(await rows()).toEqual(['2026-12-01 2RM 125 × 2']);
  });

  it('the red PR wins over a rep record in the same log', async () => {
    await log('2026-12-01', [100, 5], [150, 1]);
    expect(await rows()).toEqual(['2026-12-01 1RM 150 × 1']);
  });

  it('equal is not a record: the first log keeps it', async () => {
    await log('2026-12-01', [100, 5]);
    await log('2026-12-08', [100, 5]);
    expect(await rows()).toEqual(['2026-12-08 - 100 × 5', '2026-12-01 5RM 100 × 5']);
  });

  it('4 and 9 reps are never a record', async () => {
    await log('2026-12-01', [120, 4], [113.5, 9]);
    expect(await rows()).toEqual(['2026-12-01 - 120 × 4']);
  });

  it('deleting the record log, or editing it lighter, hands the record back', async () => {
    await log('2026-12-01', [95, 5]);
    const best = await log('2026-12-08', [100, 5]);
    expect(await rows()).toEqual(['2026-12-08 5RM 100 × 5', '2026-12-01 - 95 × 5']);

    await saveEditedLog(db, best.log.id, {
      date: '2026-12-08',
      note: '',
      percent: null,
      sets: sets([90, 5]),
    });
    expect(await rows()).toEqual(['2026-12-08 - 90 × 5', '2026-12-01 5RM 95 × 5']);

    const again = await log('2026-12-15', [102.5, 5]);
    await deleteLog(db, again.log.id);
    expect(await rows()).toEqual(['2026-12-08 - 90 × 5', '2026-12-01 5RM 95 × 5']);
  });

  it('pull-ups: a bodyweight set can hold a record until a belt set beats it', async () => {
    const pullUps = (date: string, ...pairs: [number, number][]) =>
      saveNewLog(db, { liftId: pullUpId, date, note: '', percent: null, sets: sets(...pairs) });
    await pullUps('2026-12-01', [0, 5]);
    await pullUps('2026-12-08', [16, 3], [16, 5]);
    const badges = (await listLiftSessions(db, pullUpId)).map((row) => row.recordReps);
    expect(badges).toEqual([3, null]);
  });
});

describe('AMRAP', () => {
  const endingOnAmrap = (...pairs: [number, number][]) =>
    sets(...pairs).map((set, index) => ({ ...set, isAmrap: index === pairs.length - 1 }));

  it('a row shows whether its set was the AMRAP', async () => {
    // 105 × 4, 105 × 4, 105 × 8 AMRAP: no record count, so the row shows the heaviest set.
    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: 75,
      sets: endingOnAmrap([105, 4], [105, 4], [105, 8]),
    });
    // 120 × 5, 120 × 6 AMRAP: the row shows the 5RM, set 1, not the AMRAP.
    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-11',
      note: '',
      percent: 85,
      sets: endingOnAmrap([120, 5], [120, 6]),
    });
    const rows = await listLiftSessions(db, backSquatId);
    expect(rows.map((row) => row.set)).toEqual([
      { weightKg: 120, reps: 5, isAmrap: false },
      { weightKg: 105, reps: 8, isAmrap: true },
    ]);
  });

  it('the marker is saved per set and read back', async () => {
    const { log } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: 85,
      sets: endingOnAmrap([120, 5], [120, 5], [120, 8]),
    });
    const saved = await getLog(db, log.id);
    expect(saved?.sets.map((set) => set.isAmrap)).toEqual([false, false, true]);
  });

  it("a new log follows the lift's latest log, by date", async () => {
    expect(await didLatestLogEndOnAmrap(db, backSquatId)).toBe(false); // no log yet
    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: 85,
      sets: endingOnAmrap([120, 5], [120, 8]),
    });
    expect(await didLatestLogEndOnAmrap(db, backSquatId)).toBe(true);

    // Backdated without an AMRAP: the 10 Dec log is still the latest.
    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-03',
      note: '',
      percent: 80,
      sets: sets([112.5, 5]),
    });
    expect(await didLatestLogEndOnAmrap(db, backSquatId)).toBe(true);

    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-12',
      note: '',
      percent: 80,
      sets: sets([112.5, 5]),
    });
    expect(await didLatestLogEndOnAmrap(db, backSquatId)).toBe(false);
  });
});

// Requirements sections 2 and 5: only a single gives an Olympic lift its 1RM.
describe('a snatch', () => {
  const setUpSnatch = async () => {
    const { db } = await createLogServiceTestDatabase();
    const snatchId = (await listLifts(db)).find((lift) => lift.key === 'snatch')!.id;
    const log = (...logged: [number, number][]) =>
      saveNewLog(db, {
        liftId: snatchId,
        date: '2026-12-29',
        note: '',
        sets: sets(...logged),
        percent: null,
      });
    return { log };
  };

  it('offers no first 1RM from a triple, and the single once there is one', async () => {
    const { log } = await setUpSnatch();
    expect((await log([70, 3])).prOffer).toBeNull();
    expect((await log([70, 3], [75, 1])).prOffer).toMatchObject({
      kind: 'firstOneRepMax',
      oneRepMax: { kg: 75, source: 'tested' },
    });
  });
});
