import { getBodyweightKg } from '@/db/profileRepository';
import { getLiftDetails } from './liftService';
import { saveNewLog } from './logService';
import { saveBodyweight } from './profileService';
import { createLogServiceTestDatabase, sets } from './testing/createLogServiceTestDatabase';

describe('saveBodyweight', () => {
  it('starts unknown, and a new one replaces the old', async () => {
    const { db, pullUpId } = await createLogServiceTestDatabase();
    expect((await getLiftDetails(db, pullUpId)).bodyweightKg).toBeNull();

    await saveBodyweight(db, 80);
    await saveBodyweight(db, 82.5);

    expect(await getBodyweightKg(db)).toBe(82.5);
    expect((await getLiftDetails(db, pullUpId)).bodyweightKg).toBe(82.5);
  });

  it('goes back to unknown', async () => {
    const { db } = await createLogServiceTestDatabase();
    await saveBodyweight(db, 30);
    await saveBodyweight(db, null);
    expect(await getBodyweightKg(db)).toBeNull();
  });

  it('lets a first pull-up log offer an estimate; without it, only a single does', async () => {
    const { db, pullUpId } = await createLogServiceTestDatabase();
    const log = { liftId: pullUpId, date: '2026-12-27', note: '', percent: null };

    expect((await saveNewLog(db, { ...log, sets: sets([0, 5]) })).prOffer).toBeNull();
    expect((await saveNewLog(db, { ...log, sets: sets([10, 1]) })).prOffer).toMatchObject({
      oneRepMax: { kg: 10, source: 'tested' },
    });

    await saveBodyweight(db, 80);
    expect((await saveNewLog(db, { ...log, sets: sets([0, 5]) })).prOffer).toMatchObject({
      oneRepMax: { kg: 13, source: 'estimated' },
    });
  });
});
