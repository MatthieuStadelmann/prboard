import type { Database } from './database';
import {
  getLift,
  insertLift,
  listLifts,
  updateChosenBarKg,
  updateLiftHidden,
} from './liftsRepository';
import { DATABASE_VERSION, migrateDatabase } from './migrations';
import { createTestDatabase } from './testing/createTestDatabase';

const NOW = '2026-11-30T10:00:00.000Z';
const LATER = '2026-12-01T10:00:00.000Z';

let db: Database;

beforeEach(async () => {
  db = await createTestDatabase();
});

describe('migrateDatabase', () => {
  it('brings a new database to the latest version, and running it again changes nothing', async () => {
    await migrateDatabase(db);
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(row?.user_version).toBe(DATABASE_VERSION);
  });
});

describe('liftsRepository', () => {
  it('lists lifts in the fixed order, whatever the insert order, with their equipment', async () => {
    await insertLift(db, { key: 'strictPullUp', isHidden: false }, NOW);
    await insertLift(db, { key: 'benchPress', isHidden: true }, NOW);
    await insertLift(db, { key: 'backSquat', isHidden: false }, NOW);

    expect((await listLifts(db)).map((lift) => [lift.key, lift.equipment, lift.isHidden])).toEqual([
      ['backSquat', 'barbell', false],
      ['benchPress', 'barbell', true],
      ['strictPullUp', 'bodyweight', false],
    ]);
  });

  it('refuses the same lift twice', async () => {
    await insertLift(db, { key: 'backSquat', isHidden: false }, NOW);
    await expect(insertLift(db, { key: 'backSquat', isHidden: true }, NOW)).rejects.toThrow();
  });

  it('gets one lift by id, or null', async () => {
    const id = await insertLift(db, { key: 'deadlift', isHidden: false }, NOW);
    expect(await getLift(db, id)).toMatchObject({ key: 'deadlift', chosenBarKg: null });
    expect(await getLift(db, 'missing')).toBeNull();
  });

  it('updateLiftHidden only touches updatedAt when the value changes', async () => {
    const backSquatId = await insertLift(db, { key: 'backSquat', isHidden: false }, NOW);
    const deadliftId = await insertLift(db, { key: 'deadlift', isHidden: false }, NOW);
    await updateLiftHidden(db, backSquatId, false, LATER); // no change
    await updateLiftHidden(db, deadliftId, true, LATER);

    const rows = await db.getAllAsync<{ key: string; isHidden: number; updatedAt: string }>(
      'SELECT key, isHidden, updatedAt FROM lifts ORDER BY key',
      [],
    );
    expect(rows).toEqual([
      { key: 'backSquat', isHidden: 0, updatedAt: NOW },
      { key: 'deadlift', isHidden: 1, updatedAt: LATER },
    ]);
  });

  it('saves the bar choice and can go back to the default', async () => {
    const id = await insertLift(db, { key: 'backSquat', isHidden: false }, NOW);
    await updateChosenBarKg(db, id, 15, NOW);
    expect((await getLift(db, id))?.chosenBarKg).toBe(15);
    await updateChosenBarKg(db, id, null, NOW);
    expect((await getLift(db, id))?.chosenBarKg).toBeNull();
  });
});
