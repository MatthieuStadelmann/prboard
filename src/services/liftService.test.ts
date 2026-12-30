import type { Database } from '@/db/database';
import { insertLift, listLifts } from '@/db/liftsRepository';
import { LiftKey, LIFTS } from '@/domain/lifts';
import { getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import { createTestDatabase } from '@/db/testing/createTestDatabase';
import {
  addMissingLifts,
  chooseBar,
  getLiftDetails,
  hasSetUpLifts,
  hideLift,
  listGroupsWithHiddenLifts,
  listHiddenLifts,
  listLiftOverviews,
  saveTypedOneRepMax,
  setUpLifts,
  showLift,
} from './liftService';
import { deleteLog, saveNewLog } from './logService';
import { sets } from './testing/createLogServiceTestDatabase';

/** The day the tests run on. */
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
  it('saves every lift, the unticked ones hidden, with the 1RMs that were filled', async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'frontSquat', 'deadlift', 'strictPullUp'],
      oneRepMaxes: [
        { key: 'backSquat', oneRepMax: { kg: 140, source: 'tested' } },
        { key: 'deadlift', oneRepMax: { kg: 187, source: 'estimated' } },
      ],
      today: '2026-10-12',
    });

    const lifts = await listLifts(db);
    expect(lifts).toHaveLength(LIFTS.length);
    expect(lifts.filter((lift) => !lift.isHidden).map((lift) => lift.key)).toEqual([
      'backSquat',
      'frontSquat',
      'deadlift',
      'strictPullUp',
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

  it('hides only Push Press and Thruster when no lifts are named', async () => {
    await setUpLifts(db, { oneRepMaxes: [], today: '2026-10-12' });

    const lifts = await listLifts(db);
    expect(lifts).toHaveLength(LIFTS.length);
    expect(lifts.filter((lift) => lift.isHidden).map((lift) => lift.key)).toEqual([
      'pushPress',
      'thruster',
    ]);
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

describe('addMissingLifts', () => {
  const V0_KEYS: LiftKey[] = [
    'backSquat',
    'frontSquat',
    'strictPress',
    'benchPress',
    'deadlift',
    'strictPullUp',
  ];
  /** A phone from before the Olympic lifts: six rows, Bench Press hidden. */
  const setUpV0Phone = async () => {
    for (const key of V0_KEYS) {
      await insertLift(db, { key, isHidden: key === 'benchPress' }, '2026-12-01T10:00:00.000Z');
    }
  };
  const listKeys = async (isHidden: boolean) =>
    (await listLifts(db)).filter((lift) => lift.isHidden === isHidden).map((lift) => lift.key);

  it('shows the Olympic lifts, hides the two Strength ones, and leaves the rest', async () => {
    await setUpV0Phone();
    const squatId = await liftId('backSquat');
    await saveTypedOneRepMax(db, squatId, { kg: 140, source: 'tested' }, '2026-12-01');
    const before = await listLifts(db);

    await addMissingLifts(db);

    expect(await listKeys(true)).toEqual(['benchPress', 'pushPress', 'thruster']);
    expect(await listKeys(false)).toEqual([
      'backSquat',
      'frontSquat',
      'strictPress',
      'deadlift',
      'strictPullUp',
      'snatch',
      'powerSnatch',
      'clean',
      'powerClean',
      'cleanAndJerk',
      'jerk',
      'overheadSquat',
    ]);
    expect((await listLifts(db)).slice(0, V0_KEYS.length)).toEqual(before);
    expect(await getCurrentOneRepMax(db, squatId)).toMatchObject({ kg: 140 });
  });

  it('adds nothing the second time, not even a lift hidden since', async () => {
    await setUpV0Phone();
    await addMissingLifts(db);
    await hideLift(db, await liftId('snatch'));
    const before = await listLifts(db);
    await addMissingLifts(db);
    expect(await listLifts(db)).toEqual(before);
  });

  it('waits for onboarding on a fresh install', async () => {
    await addMissingLifts(db);
    expect(await hasSetUpLifts(db)).toBe(false);
  });
});

describe('hiding and adding a lift', () => {
  beforeEach(async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'deadlift'],
      oneRepMaxes: [{ key: 'deadlift', oneRepMax: { kg: 180, source: 'tested' } }],
      today: '2026-10-12',
    });
  });

  const visibleKeys = async () =>
    (await listLifts(db)).filter((lift) => !lift.isHidden).map((lift) => lift.key);

  it('hides a lift and brings it back with its 1RM and logs', async () => {
    const deadliftId = await liftId('deadlift');
    await saveNewLog(db, {
      liftId: deadliftId,
      date: '2026-11-02',
      note: '',
      sets: sets([150, 5]),
      percent: null,
    });

    await hideLift(db, deadliftId);
    expect(await visibleKeys()).toEqual(['backSquat']);
    expect(await listGroupsWithHiddenLifts(db)).toContain('strength');

    await showLift(db, deadliftId);
    expect(await visibleKeys()).toEqual(['backSquat', 'deadlift']);
    expect((await getLiftDetails(db, deadliftId)).currentOneRepMax).toMatchObject({ kg: 180 });
  });

  it('refuses to hide the last lift in a tab, whatever the other tab holds', async () => {
    await showLift(db, await liftId('snatch'));
    await hideLift(db, await liftId('deadlift'));
    await expect(hideLift(db, await liftId('snatch'))).rejects.toThrow('At least one lift');
    await expect(hideLift(db, await liftId('backSquat'))).rejects.toThrow('At least one lift');
    expect(await visibleKeys()).toEqual(['backSquat', 'snatch']);
  });

  it('hiding a lift that is already hidden changes nothing', async () => {
    await hideLift(db, await liftId('benchPress'));
    expect(await visibleKeys()).toEqual(['backSquat', 'deadlift']);
  });

  it('says which tabs still have a lift to add', async () => {
    expect(await listGroupsWithHiddenLifts(db)).toEqual(['strength', 'olympic']);
    for (const lift of await listLifts(db)) await showLift(db, lift.id);
    expect(await listGroupsWithHiddenLifts(db)).toEqual([]);
    await hideLift(db, await liftId('snatch'));
    expect(await listGroupsWithHiddenLifts(db)).toEqual(['olympic']);
  });
});

describe('listHiddenLifts', () => {
  it('gives each hidden lift with its 1RM and how many sessions it has', async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'benchPress', 'deadlift', 'strictPress'],
      oneRepMaxes: [{ key: 'frontSquat', oneRepMax: { kg: 110, source: 'tested' } }],
      today: '2026-10-12',
    });
    const frontSquatId = await liftId('frontSquat');
    for (const date of ['2026-11-02', '2026-11-09', '2026-11-16']) {
      await saveNewLog(db, {
        liftId: frontSquatId,
        date,
        note: '',
        sets: sets([90, 5]),
        percent: null,
      });
    }
    const { log } = await saveNewLog(db, {
      liftId: frontSquatId,
      date: '2026-11-23',
      note: '',
      sets: sets([90, 5]),
      percent: null,
    });
    await deleteLog(db, log.id); // a deleted log isn't a session

    const strengthLifts = (await listHiddenLifts(db)).filter((lift) => lift.group === 'strength');
    expect(strengthLifts.slice(0, 2)).toEqual([
      expect.objectContaining({
        key: 'frontSquat',
        currentOneRepMax: expect.objectContaining({ kg: 110 }),
        logCount: 3,
      }),
      expect.objectContaining({ key: 'strictPullUp', currentOneRepMax: null, logCount: 0 }),
    ]);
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

  it('only visible lifts, each with its current 1RM', async () => {
    const overviews = await listLiftOverviews(db);
    const byKey = (key: string) => overviews.find((lift) => lift.key === key);
    expect(overviews.map((lift) => lift.key).sort()).toEqual([
      'backSquat',
      'benchPress',
      'frontSquat',
      'strictPullUp',
    ]);
    expect(byKey('backSquat')?.currentOneRepMax).toMatchObject({ kg: 140, source: 'tested' });
    expect(byKey('frontSquat')?.currentOneRepMax).toBeNull();
  });

  // Section 7, cases (the date line on the Lifts list).
  it('last lifted: the day of the newest log, by date then saved last', async () => {
    const log = (key: string, date: string) =>
      liftId(key).then((id) =>
        saveNewLog(db, { liftId: id, date, note: '', sets: sets([100, 5]), percent: null }),
      );
    await log('backSquat', '2026-12-09');
    await log('backSquat', '2026-12-16'); // logged late: its date counts, not when it was saved
    const newestBench = await log('benchPress', '2026-12-16');
    await log('benchPress', '2026-12-09');
    await log('strictPullUp', '2025-11-12');

    const lastLifted = async () =>
      Object.fromEntries(
        (await listLiftOverviews(db)).map((lift) => [lift.key, lift.lastLiftedOn]),
      );
    expect(await lastLifted()).toEqual({
      backSquat: '2026-12-16',
      benchPress: '2026-12-16', // the 9 Dec log was saved last, but it's older
      frontSquat: null, // never logged: no line
      strictPullUp: '2025-11-12',
    });

    await deleteLog(db, newestBench.log.id); // falls back to the one before
    expect((await lastLifted()).benchPress).toBe('2026-12-09');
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
    expect((await listLiftOverviews(db))[0].chosenBarKg).toBe(15);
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

  it('says when the lift is the only one in its tab: it has no Hide from list', async () => {
    await setUpLifts(db, {
      visibleKeys: ['backSquat', 'deadlift', 'snatch', 'clean'],
      oneRepMaxes: [],
      today: TODAY,
    });
    expect((await getLiftDetails(db, await liftId('backSquat'))).isLastInGroup).toBe(false);
    await hideLift(db, await liftId('deadlift'));
    expect((await getLiftDetails(db, await liftId('backSquat'))).isLastInGroup).toBe(true);
    expect((await getLiftDetails(db, await liftId('deadlift'))).isLastInGroup).toBe(false);
  });

  it('throws for a lift that does not exist', async () => {
    await expect(getLiftDetails(db, 'missing')).rejects.toThrow('No lift missing');
  });
});
