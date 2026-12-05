import type { Database } from '@/db/database';
import { listLifts } from '@/db/liftsRepository';
import { getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import { createTestDatabase } from '@/db/testing/createTestDatabase';
import {
  chooseBar,
  getLiftDetails,
  hasSetUpLifts,
  listLiftOverviews,
  saveTypedOneRepMax,
  setUpLifts,
  updateVisibleLifts,
} from './liftService';
import { deleteLog, saveNewLog } from './logService';
import { sets } from './testing/createLogServiceTestDatabase';

/** The day the tests run on: records are new for 14 days from their log's date. */
const TODAY = '2026-12-05';

let db: Database;

beforeEach(async () => {
  db = await createTestDatabase();
});

const liftId = async (key: string) => (await listLifts(db)).find((lift) => lift.key === key)!.id;

describe('hasSetUpLifts', () => {
  it('is false on a fresh install and true once onboarding saved the lifts', async () => {
    expect(await hasSetUpLifts(db)).toBe(false);
    await setUpLifts(db, { visibleKeys: ['deadlift'], oneRepMaxes: [], today: '2026-12-01' });
    expect(await hasSetUpLifts(db)).toBe(true);
  });
});

describe('setUpLifts', () => {
  it('saves all six, the unticked ones hidden, with the 1RMs that were filled', async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'frontSquat', 'deadlift', 'strictPullUp'],
      oneRepMaxes: [
        { key: 'backSquat', oneRepMax: { kg: 140, source: 'tested' } },
        { key: 'deadlift', oneRepMax: { kg: 187, source: 'estimated' } },
      ],
      today: '2026-10-12',
    });

    expect((await listLifts(db)).map((lift) => [lift.key, lift.isHidden])).toEqual([
      ['backSquat', false],
      ['frontSquat', false],
      ['strictPress', true],
      ['benchPress', true],
      ['deadlift', false],
      ['strictPullUp', false],
    ]);
    expect(await getCurrentOneRepMax(db, await liftId('backSquat'))).toMatchObject({
      kg: 140,
      source: 'tested',
      date: '2026-10-12',
      logId: null,
    });
    expect(await getCurrentOneRepMax(db, await liftId('deadlift'))).toMatchObject({
      kg: 187,
      source: 'estimated',
    });
    expect(await getCurrentOneRepMax(db, await liftId('frontSquat'))).toBeNull(); // left empty
  });

  it('refuses zero lifts, and saves nothing', async () => {
    await expect(
      setUpLifts(db, { visibleKeys: [], oneRepMaxes: [], today: '2026-10-12' }),
    ).rejects.toThrow('At least one lift');
    expect(await listLifts(db)).toEqual([]);
  });

  it('saves nothing at all if one 1RM fails', async () => {
    await expect(
      setUpLifts(db, {
        visibleKeys: ['backSquat'],
        oneRepMaxes: [{ key: 'deadlift', oneRepMax: { kg: -5, source: 'tested' } }],
        today: '2026-10-12',
      }),
    ).rejects.toThrow();
    expect(await listLifts(db)).toEqual([]);
  });

  it('refuses to run twice', async () => {
    const setUp = { visibleKeys: ['backSquat' as const], oneRepMaxes: [], today: '2026-10-12' };
    await setUpLifts(db, setUp);
    await expect(setUpLifts(db, setUp)).rejects.toThrow();
  });
});

describe('updateVisibleLifts', () => {
  beforeEach(async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'deadlift'],
      oneRepMaxes: [{ key: 'deadlift', oneRepMax: { kg: 180, source: 'tested' } }],
      today: '2026-10-12',
    });
  });

  it('shows the ticked lifts and hides the others, keeping their 1RMs', async () => {
    await updateVisibleLifts(db, ['backSquat', 'benchPress']);
    const visible = (await listLifts(db)).filter((lift) => !lift.isHidden);
    expect(visible.map((lift) => lift.key)).toEqual(['backSquat', 'benchPress']);

    await updateVisibleLifts(db, ['deadlift']); // ticked again: its 1RM is still there
    expect((await listLiftOverviews(db, TODAY))[0]).toMatchObject({
      key: 'deadlift',
      currentOneRepMax: { kg: 180 },
    });
  });

  it('refuses to hide every lift', async () => {
    await expect(updateVisibleLifts(db, [])).rejects.toThrow('At least one lift');
  });
});

describe('listLiftOverviews', () => {
  beforeEach(async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'frontSquat', 'benchPress', 'strictPullUp'],
      oneRepMaxes: [{ key: 'backSquat', oneRepMax: { kg: 140, source: 'tested' } }],
      today: '2026-10-12',
    });
  });

  it('only visible lifts, the fixed order while nothing is logged, with each current 1RM', async () => {
    const overviews = await listLiftOverviews(db, TODAY);
    expect(overviews.map((lift) => lift.key)).toEqual([
      'backSquat',
      'frontSquat',
      'benchPress',
      'strictPullUp',
    ]);
    expect(overviews[0].currentOneRepMax).toMatchObject({ kg: 140, source: 'tested' });
    expect(overviews[1].currentOneRepMax).toBeNull();
    expect(overviews.every((lift) => lift.lastLog === null)).toBe(true);
  });

  it('the most recently logged first; a deleted log no longer counts', async () => {
    const log = (key: string, date: string) =>
      liftId(key).then((id) =>
        saveNewLog(db, { liftId: id, date, note: '', sets: sets([60, 5]), percent: null }),
      );
    await log('backSquat', '2026-11-23');
    await log('benchPress', '2026-11-26');
    const pullUps = await log('strictPullUp', '2026-11-29');
    await deleteLog(db, pullUps.log.id);

    expect(
      (await listLiftOverviews(db, TODAY)).map((lift) => [lift.key, lift.lastLog?.date]),
    ).toEqual([
      ['benchPress', '2026-11-26'],
      ['backSquat', '2026-11-23'],
      ['frontSquat', undefined],
      ['strictPullUp', undefined],
    ]);
  });
  it("what's new: a recent record that beat an earlier one, the typed 1RM included", async () => {
    const log = (key: string, date: string, ...pairs: [number, number][]) =>
      liftId(key).then((id) =>
        saveNewLog(db, { liftId: id, date, note: '', sets: sets(...pairs), percent: null }),
      );
    await log('backSquat', '2026-12-01', [145, 1]); // beats the typed 140
    await log('benchPress', '2026-11-28', [80, 5]);
    const benchPr = await log('benchPress', '2026-12-03', [85, 5]);
    await log('frontSquat', '2026-12-02', [100, 5]); // a first 5RM: a start
    await log('strictPullUp', '2026-11-20', [10, 3], [8, 5]);
    await log('strictPullUp', '2026-11-21', [12, 3]); // 16 days ago: no longer new

    const newRecords = async () =>
      Object.fromEntries(
        (await listLiftOverviews(db, TODAY)).map((lift) => [lift.key, lift.newRecord]),
      );
    expect(await newRecords()).toEqual({
      benchPress: { reps: 5, kg: 85 },
      frontSquat: null,
      backSquat: { reps: 1, kg: 145 },
      strictPullUp: null,
    });

    await deleteLog(db, benchPr.log.id); // the 80 × 5 is latest again, and a first
    expect((await newRecords()).benchPress).toBeNull();
  });
});

describe('saveTypedOneRepMax and chooseBar', () => {
  beforeEach(async () => {
    await setUpLifts(db, {
      visibleKeys: ['frontSquat'],
      oneRepMaxes: [],
      today: '2026-10-12',
    });
  });

  it('a typed 1RM becomes the current one', async () => {
    const id = await liftId('frontSquat');
    await saveTypedOneRepMax(db, id, { kg: 115, source: 'tested' }, '2026-11-30');
    expect(await getCurrentOneRepMax(db, id)).toMatchObject({
      kg: 115,
      date: '2026-11-30',
      logId: null,
    });
  });

  it('the bar choice is saved on the lift', async () => {
    const id = await liftId('frontSquat');
    await chooseBar(db, id, 15);
    expect((await listLiftOverviews(db, TODAY))[0].chosenBarKg).toBe(15);
  });
});

describe('getLiftDetails', () => {
  it('gives the lift with its current 1RM, or null for none', async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'deadlift'],
      oneRepMaxes: [{ key: 'backSquat', oneRepMax: { kg: 140, source: 'tested' } }],
      today: '2026-11-12',
    });
    const squat = await getLiftDetails(db, await liftId('backSquat'));
    expect(squat).toMatchObject({
      key: 'backSquat',
      currentOneRepMax: { kg: 140, source: 'tested', date: '2026-11-12' },
    });
    expect((await getLiftDetails(db, await liftId('deadlift'))).currentOneRepMax).toBeNull();
  });

  it('throws for a lift that does not exist', async () => {
    await expect(getLiftDetails(db, 'missing')).rejects.toThrow('No lift missing');
  });
});
