import type { Database } from '@/db/database';
import { addOneRepMax, getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import {
  acceptPrOffer,
  deleteLog,
  getLog,
  listRecentLogs,
  previewLogDeletion,
  saveEditedLog,
  saveNewLog,
} from './logService';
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
    const { prOffer } = await saveNewLog(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([16, 3], [16, 3], [0, 9]),
    });
    expect(prOffer).toEqual({
      kind: 'firstOneRepMax',
      oneRepMax: { kg: 17.5, source: 'estimated' },
      fromSet: { weightKg: 16, reps: 3 },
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
    expect(await listRecentLogs(db, backSquatId, 3)).toEqual([]);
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

  it('"mark as tested" adds a tested row with the same kilos', async () => {
    await addOneRepMax(db, {
      liftId: pullUpId,
      kg: 10,
      source: 'estimated',
      date: '2026-10-12',
      logId: null,
    });
    const { log, prOffer } = await saveNewLog(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([10, 1]),
    });
    expect(prOffer).toEqual({ kind: 'markTested', kg: 10 });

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
    const log = await saveLogAndAcceptPr(db, {
      liftId: pullUpId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([16, 3]),
    });
    expect(await previewLogDeletion(db, log.id)).toEqual({ removedKg: 17.5, restoredKg: null });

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

describe('listRecentLogs', () => {
  it('newest date first, same date saved last first, with the heaviest set and the PR badge', async () => {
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

    expect(await listRecentLogs(db, backSquatId, 3)).toEqual([
      expect.objectContaining({
        date: '2026-11-29',
        note: 'saved last',
        heaviestSet: { weightKg: 115, reps: 2 },
        setOneRepMax: false,
      }),
      expect.objectContaining({
        id: pr.id,
        heaviestSet: { weightKg: 145, reps: 1 },
        setOneRepMax: true,
      }),
      expect.objectContaining({ date: '2026-11-26', heaviestSet: { weightKg: 112.5, reps: 5 } }),
    ]);
  });

  it('a lift with no logs has no rows', async () => {
    expect(await listRecentLogs(db, backSquatId, 3)).toEqual([]);
  });
});
