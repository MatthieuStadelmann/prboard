import type { Database } from './database';
import { createLifts, listLifts, updateChosenBarKg, updateLiftVisibility } from './liftsRepository';
import { DATABASE_VERSION, migrateDatabase } from './migrations';
import { createTestDatabase } from './testing/createTestDatabase';

// expo-crypto needs the phone; any unique id will do here.
let mockNextId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${++mockNextId}` }));

let db: Database;

beforeEach(async () => {
  db = await createTestDatabase();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('migrateDatabase', () => {
  it('brings a new database to the latest version, and running it again changes nothing', async () => {
    await migrateDatabase(db);
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(row?.user_version).toBe(DATABASE_VERSION);
  });
});

describe('createLifts', () => {
  it('saves all six in the fixed order, the unticked ones hidden', async () => {
    await createLifts(db, ['backSquat', 'frontSquat', 'deadlift', 'strictPullUp']);
    const lifts = await listLifts(db);

    expect(lifts.map((lift) => [lift.key, lift.equipment, lift.isHidden])).toEqual([
      ['backSquat', 'barbell', false],
      ['frontSquat', 'barbell', false],
      ['strictPress', 'barbell', true],
      ['benchPress', 'barbell', true],
      ['deadlift', 'barbell', false],
      ['strictPullUp', 'bodyweight', false],
    ]);
    expect(lifts.every((lift) => lift.chosenBarKg === null)).toBe(true);
    expect(new Set(lifts.map((lift) => lift.id)).size).toBe(6);
  });

  it('refuses zero lifts', async () => {
    await expect(createLifts(db, [])).rejects.toThrow('At least one lift');
    expect(await listLifts(db)).toEqual([]);
  });

  it('refuses to create the lifts twice, and keeps the first ones', async () => {
    await createLifts(db, ['backSquat']);
    await expect(createLifts(db, ['deadlift'])).rejects.toThrow();
    expect((await listLifts(db)).filter((lift) => !lift.isHidden).map((lift) => lift.key)).toEqual([
      'backSquat',
    ]);
  });
});

describe('updateLiftVisibility', () => {
  it('shows the ticked lifts and hides the others', async () => {
    await createLifts(db, ['backSquat', 'deadlift']);
    await updateLiftVisibility(db, ['backSquat', 'benchPress']);

    const visible = (await listLifts(db)).filter((lift) => !lift.isHidden);
    expect(visible.map((lift) => lift.key)).toEqual(['backSquat', 'benchPress']);
  });

  it('only touches updatedAt on lifts that changed', async () => {
    jest.useFakeTimers({ now: new Date('2026-11-30T10:00:00Z') });
    await createLifts(db, ['backSquat', 'deadlift']);
    jest.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    await updateLiftVisibility(db, ['backSquat', 'benchPress']);

    const rows = await db.getAllAsync<{ key: string; updatedAt: string }>(
      'SELECT key, updatedAt FROM lifts ORDER BY key',
      [],
    );
    const changed = rows.filter((row) => row.updatedAt.startsWith('2026-12-01'));
    expect(changed.map((row) => row.key).sort()).toEqual(['benchPress', 'deadlift']);
  });

  it('refuses to hide every lift', async () => {
    await createLifts(db, ['backSquat']);
    await expect(updateLiftVisibility(db, [])).rejects.toThrow('At least one lift');
  });
});

describe('updateChosenBarKg', () => {
  it('saves the bar choice and can go back to the default', async () => {
    await createLifts(db, ['backSquat']);
    const [backSquat] = await listLifts(db);

    await updateChosenBarKg(db, backSquat.id, 15);
    expect((await listLifts(db))[0].chosenBarKg).toBe(15);

    await updateChosenBarKg(db, backSquat.id, null);
    expect((await listLifts(db))[0].chosenBarKg).toBeNull();
  });
});
