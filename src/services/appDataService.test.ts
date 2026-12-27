import { hasSetUpLifts } from '@/services/liftService';
import { saveBodyweight } from '@/services/profileService';
import {
  createLogServiceTestDatabase,
  saveLogAndAcceptPr,
  sets,
} from '@/services/testing/createLogServiceTestDatabase';
import { eraseAllData } from './appDataService';

const TABLES = ['lifts', 'logs', 'sets', 'oneRepMaxes', 'profile'];

describe('eraseAllData', () => {
  it('empties every table, so the app starts over at onboarding', async () => {
    const { db, backSquatId } = await createLogServiceTestDatabase();
    // A PR log fills four tables, and its 1RM points at the log (the foreign key
    // that makes the delete order matter).
    await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([145, 1]),
    });

    await saveBodyweight(db, 80);

    await eraseAllData(db);

    for (const table of TABLES) {
      const row = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) AS count FROM ${table}`,
        [],
      );
      expect({ table, count: row?.count }).toEqual({ table, count: 0 });
    }
    expect(await hasSetUpLifts(db)).toBe(false);
  });
});
