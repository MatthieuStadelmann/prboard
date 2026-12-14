import type { Database } from '@/db/database';
import type { Log } from '@/domain/logs';
import { saveTypedOneRepMax } from './liftService';
import { dismissAmrapWarning, getAmrapWarning } from './amrapService';
import { listRecentLogs, saveEditedLog, saveNewLog } from './logService';
import { createLogServiceTestDatabase, sets } from './testing/createLogServiceTestDatabase';

let db: Database;
let backSquatId: string;
let pullUpId: string;

beforeEach(async () => {
  // Back Squat: 140 tested.
  ({ db, backSquatId, pullUpId } = await createLogServiceTestDatabase());
});

/** 3 × 5 at the AMRAP's weight, the last set as the AMRAP. */
const logAmrap = async (date: string, weightKg: number, reps: number, liftId = backSquatId) =>
  (
    await saveNewLog(db, {
      liftId,
      date,
      note: '',
      percent: null,
      sets: [...sets([weightKg, 5], [weightKg, 5]), { weightKg, reps, isAmrap: true }],
    })
  ).log;

describe('getAmrapWarning', () => {
  it('120 × 8 on a 140 1RM warns, with the AMRAP as logged', async () => {
    const log = await logAmrap('2026-12-10', 120, 8);
    expect(await getAmrapWarning(db, backSquatId)).toEqual({
      logId: log.id,
      set: { weightKg: 120, reps: 8 },
    });
  });

  it('no AMRAP, or one that fits the 1RM (120 × 6): no warning', async () => {
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();
    await logAmrap('2026-12-10', 120, 6);
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();
  });

  it("it's about the latest AMRAP: a newer one that fits ends it", async () => {
    await logAmrap('2026-12-03', 120, 8);
    await logAmrap('2026-12-10', 120, 6);
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();
  });

  it('checked against today’s 1RM: 145 still warns, 152 ends it', async () => {
    await logAmrap('2026-12-10', 120, 8);
    await saveTypedOneRepMax(db, backSquatId, { kg: 145, source: 'tested' }, '2026-12-11');
    expect(await getAmrapWarning(db, backSquatId)).not.toBeNull();
    await saveTypedOneRepMax(db, backSquatId, { kg: 152, source: 'estimated' }, '2026-12-12');
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();
  });

  it('dismissed stays dismissed through an edit; the next AMRAP that warns brings it back', async () => {
    const log: Log = await logAmrap('2026-12-03', 120, 8);
    await dismissAmrapWarning(db, log.id);
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();

    await saveEditedLog(db, log.id, { ...log, note: 'strong day' });
    expect(await getAmrapWarning(db, backSquatId)).toBeNull();

    await logAmrap('2026-12-10', 120, 7);
    expect(await getAmrapWarning(db, backSquatId)).not.toBeNull();
  });

  it('a pull-up AMRAP at +0 never warns', async () => {
    await saveTypedOneRepMax(db, pullUpId, { kg: 0, source: 'tested' }, '2026-12-01');
    await logAmrap('2026-12-10', 0, 12, pullUpId);
    expect(await getAmrapWarning(db, pullUpId)).toBeNull();
  });
});

describe('AMRAP and records (section 5)', () => {
  it('an AMRAP never holds a rep record: 115 × 5 holds the 5RM, not 120 × 5 AMRAP', async () => {
    await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: null,
      sets: [...sets([115, 5]), { weightKg: 120, reps: 5, isAmrap: true }],
    });
    const [row] = await listRecentLogs(db, backSquatId, 1);
    expect(row.recordReps).toBe(5);
    expect(row.set).toEqual({ weightKg: 115, reps: 5, isAmrap: false });
  });

  it('a 1-rep AMRAP heavier than the 1RM is still a single: it offers the PR', async () => {
    const { prOffer } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: null,
      sets: [{ weightKg: 145, reps: 1, isAmrap: true }],
    });
    expect(prOffer).toEqual({ kind: 'newOneRepMax', oneRepMax: { kg: 145, source: 'tested' } });
  });

  it('a lift with no 1RM: an AMRAP 120 × 8 offers a first estimated 1RM', async () => {
    const { prOffer } = await saveNewLog(db, {
      liftId: pullUpId,
      date: '2026-12-10',
      note: '',
      percent: null,
      sets: [{ weightKg: 12, reps: 8, isAmrap: true }],
    });
    expect(prOffer).toMatchObject({ kind: 'firstOneRepMax', oneRepMax: { source: 'estimated' } });
  });
});
