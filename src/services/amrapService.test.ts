import type { Database } from '@/db/database';
import { getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import type { Log, LoggedSet } from '@/domain/logs';
import { saveTypedOneRepMax } from './liftService';
import { dismissAmrapWarning, saveAmrapEstimate } from './amrapService';
import { deleteLog, listLiftSessions, saveEditedLog, saveNewLog } from './logService';
import { saveBodyweight } from './profileService';
import { createLogServiceTestDatabase, sets } from './testing/createLogServiceTestDatabase';

let db: Database;
let backSquatId: string;
let pullUpId: string;

beforeEach(async () => {
  // Back Squat: 140 tested.
  ({ db, backSquatId, pullUpId } = await createLogServiceTestDatabase());
});

/** 2 × 5 at the AMRAP's weight, then the AMRAP. */
const amrapSets = (weightKg: number, reps: number): LoggedSet[] => [
  ...sets([weightKg, 5], [weightKg, 5]),
  { weightKg, reps, isAmrap: true },
];

const logAmrap = (date: string, weightKg: number, reps: number, liftId = backSquatId) =>
  saveNewLog(db, { liftId, date, note: '', percent: null, sets: amrapSets(weightKg, reps) });

// Requirements section 5, "when the AMRAP sheet comes up" (1RM 140).
describe('the AMRAP sheet after a save', () => {
  it('a new log ending 120 × 8 AMRAP: the sheet, 152 in the stepper', async () => {
    const { prOffer, amrapOffer } = await logAmrap('2026-12-10', 120, 8);
    expect(prOffer).toBeNull();
    expect(amrapOffer).toEqual({
      set: { weightKg: 120, reps: 8 },
      estimateKg: 152,
      currentKg: 140,
    });
  });

  it('120 × 10: 152, counted as 8 reps', async () => {
    const { amrapOffer } = await logAmrap('2026-12-10', 120, 10);
    expect(amrapOffer).toMatchObject({ estimateKg: 152 });
  });

  it('an AMRAP that fits (120 × 6), or no AMRAP: no sheet', async () => {
    expect((await logAmrap('2026-12-10', 120, 6)).amrapOffer).toBeNull();
    const { amrapOffer } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-11',
      note: '',
      percent: null,
      sets: sets([120, 8]),
    });
    expect(amrapOffer).toBeNull();
  });

  it('145 × 1, then 120 × 8 AMRAP: the PR sheet only (the PR wins)', async () => {
    const { prOffer, amrapOffer } = await saveNewLog(db, {
      liftId: backSquatId,
      date: '2026-12-10',
      note: '',
      percent: null,
      sets: [...sets([145, 1]), { weightKg: 120, reps: 8, isAmrap: true }],
    });
    expect(prOffer).not.toBeNull();
    expect(amrapOffer).toBeNull();
  });

  it('editing the latest AMRAP log, 120 × 6 → 120 × 8, never dismissed: the sheet', async () => {
    const { log } = await logAmrap('2026-12-10', 120, 6);
    const { amrapOffer } = await saveEditedLog(db, log.id, { ...log, sets: amrapSets(120, 8) });
    expect(amrapOffer).toMatchObject({ estimateKg: 152 });
  });

  it('editing a log whose sheet was closed: no sheet (stays dismissed)', async () => {
    const { log } = await logAmrap('2026-12-10', 120, 8);
    await dismissAmrapWarning(db, log.id);
    const { amrapOffer } = await saveEditedLog(db, log.id, { ...log, sets: amrapSets(120, 9) });
    expect(amrapOffer).toBeNull();
  });

  it('only the note changes: no sheet', async () => {
    const { log } = await logAmrap('2026-12-10', 120, 8);
    expect((await saveEditedLog(db, log.id, { ...log, note: 'strong' })).amrapOffer).toBeNull();
  });

  it('an old notebook session, dated before the latest AMRAP, that warns: no sheet', async () => {
    await logAmrap('2026-12-10', 120, 6);
    expect((await logAmrap('2026-11-20', 120, 8)).amrapOffer).toBeNull();
  });

  it('editing an older AMRAP, not the latest: no sheet', async () => {
    const { log: older } = await logAmrap('2026-12-03', 120, 6);
    await logAmrap('2026-12-10', 120, 6);
    const { amrapOffer } = await saveEditedLog(db, older.id, {
      ...older,
      sets: amrapSets(120, 8),
    });
    expect(amrapOffer).toBeNull();
  });

  it('the next AMRAP that warns asks again after a dismissal', async () => {
    const { log } = await logAmrap('2026-12-03', 120, 8);
    await dismissAmrapWarning(db, log.id);
    expect((await logAmrap('2026-12-10', 120, 7)).amrapOffer).toMatchObject({ estimateKg: 148 });
  });

  it('a pull-up AMRAP at +0 never asks', async () => {
    await saveTypedOneRepMax(db, pullUpId, { kg: 0, source: 'tested' }, '2026-12-01');
    expect((await logAmrap('2026-12-10', 0, 12, pullUpId)).amrapOffer).toBeNull();
  });
});

describe('saveAmrapEstimate', () => {
  it('saves the stepper value as an estimated 1RM, dated the AMRAP log’s day', async () => {
    const { log } = await logAmrap('2026-12-10', 120, 8);
    await saveAmrapEstimate(db, log, 145);
    expect(await getCurrentOneRepMax(db, backSquatId)).toMatchObject({
      kg: 145,
      source: 'estimated',
      date: '2026-12-10',
      logId: log.id,
    });
  });

  it('the 140 single stays the PR: Sessions keeps its badge off the AMRAP log', async () => {
    const { log } = await logAmrap('2026-12-10', 120, 8);
    await saveAmrapEstimate(db, log, 152);
    const [row] = await listLiftSessions(db, backSquatId);
    expect(row.recordReps).not.toBe(1);
  });

  it('deleting the AMRAP log brings the previous 1RM back', async () => {
    const { log }: { log: Log } = await logAmrap('2026-12-10', 120, 8);
    await saveAmrapEstimate(db, log, 152);
    await deleteLog(db, log.id);
    expect((await getCurrentOneRepMax(db, backSquatId))?.kg).toBe(140);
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
    const [row] = await listLiftSessions(db, backSquatId);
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

  it('a lift with no 1RM: an AMRAP offers a first estimated 1RM', async () => {
    await saveBodyweight(db, 80);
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
