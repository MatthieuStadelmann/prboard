import { getBodyweightKg } from '@/db/profileRepository';
import {
  getLiftDetails,
  hideLift,
  listGroupsWithHiddenLifts,
  listHiddenLifts,
  listLiftOverviews,
  saveTypedOneRepMax,
  showLift,
} from './liftService';
import { saveNewLog } from './logService';
import { readShowsOlympicLifts, saveBodyweight, saveShowsOlympicLifts } from './profileService';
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

// Requirements section 7: "Olympic lifts: Yes | No" in the app settings.
describe('saveShowsOlympicLifts', () => {
  /** Back Squat, Strict Pull-Up, Snatch (60 kg) and Clean on the list. */
  const setUpOlympicLifts = async () => {
    const { db } = await createLogServiceTestDatabase();
    const idOf = async (key: string) =>
      (await listHiddenLifts(db)).find((lift) => lift.key === key)!.id;
    const snatchId = await idOf('snatch');
    await showLift(db, snatchId);
    await showLift(db, await idOf('clean'));
    await saveTypedOneRepMax(db, snatchId, { kg: 60, source: 'tested' }, '2026-12-29');
    return { db, snatchId };
  };

  it('is Yes from the start, also once only a bodyweight was saved', async () => {
    const { db } = await setUpOlympicLifts();
    expect(await readShowsOlympicLifts(db)).toBe(true);
    await saveBodyweight(db, 80);
    expect(await readShowsOlympicLifts(db)).toBe(true);
  });

  it('No takes them off the list and out of Add lift, and keeps the bodyweight', async () => {
    const { db } = await setUpOlympicLifts();
    await saveBodyweight(db, 80);
    await saveShowsOlympicLifts(db, false);

    expect((await listLiftOverviews(db)).map((lift) => lift.key)).toEqual([
      'backSquat',
      'strictPullUp',
    ]);
    expect((await listHiddenLifts(db)).every((lift) => lift.group === 'strength')).toBe(true);
    expect(await listGroupsWithHiddenLifts(db)).toEqual(['strength']);
    expect(await getBodyweightKg(db)).toBe(80);
  });

  it('Yes brings back the same lifts and 1RMs, the hidden ones still hidden', async () => {
    const { db, snatchId } = await setUpOlympicLifts();
    const before = await listLiftOverviews(db);
    await saveShowsOlympicLifts(db, false);
    await saveShowsOlympicLifts(db, true);
    expect(await listLiftOverviews(db)).toEqual(before);

    await hideLift(db, snatchId);
    await saveShowsOlympicLifts(db, false);
    await saveShowsOlympicLifts(db, true);
    expect((await listHiddenLifts(db)).find((lift) => lift.id === snatchId)).toMatchObject({
      currentOneRepMax: { kg: 60 },
    });
  });
});
