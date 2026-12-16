import { hasSetUpLifts } from '@/services/liftService';
import {
  createLogServiceTestDatabase,
  saveLogAndAcceptPr,
  sets,
} from '@/services/testing/createLogServiceTestDatabase';
import { eraseAllData } from './appDataService';

const TABLES = ['lifts', 'logs', 'sets', 'oneRepMaxes'];

describe('eraseAllData', () => {
  it('empties every table, so the app starts over at onboarding', async () => {
    const { db, backSquatId } = await createLogServiceTestDatabase();
    // A PR log fills all four tables, and its 1RM points at the log (the foreign key
    // that makes the delete order matter).
    await saveLogAndAcceptPr(db, {
      liftId: backSquatId,
      date: '2026-11-29',
      note: '',
      percent: null,
      sets: sets([145, 1]),
    });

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
