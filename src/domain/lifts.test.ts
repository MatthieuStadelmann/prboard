import { sortInLiftOrder, LiftKey, LIFTS, sortByRecentUse } from './lifts';

/** `{ benchPress: '2026-11-26' }` → all six lifts, the listed ones logged on that date. */
const liftsLoggedOn = (dates: Partial<Record<LiftKey, string>>) =>
  LIFTS.map(({ key }) => ({
    key,
    lastLog: dates[key] ? { date: dates[key], savedAt: `${dates[key]}T20:00:00.000Z` } : null,
  }));

describe('sortByRecentUse', () => {
  // Requirements section 7: logged lifts by last log date, then the fixed order.
  it.each<[string, Partial<Record<LiftKey, string>>, LiftKey[]]>([
    [
      'nothing logged: the fixed order',
      {},
      ['backSquat', 'frontSquat', 'strictPress', 'benchPress', 'deadlift', 'strictPullUp'],
    ],
    [
      'Bench Thursday, Back Squat Monday',
      { backSquat: '2026-11-23', benchPress: '2026-11-26' },
      ['benchPress', 'backSquat', 'frontSquat', 'strictPress', 'deadlift', 'strictPullUp'],
    ],
    [
      'a backdated log ranks by its date',
      { deadlift: '2026-11-15', strictPress: '2026-11-20' },
      ['strictPress', 'deadlift', 'backSquat', 'frontSquat', 'benchPress', 'strictPullUp'],
    ],
  ])('%s', (_, dates, expected) => {
    expect(sortByRecentUse(liftsLoggedOn(dates)).map((lift) => lift.key)).toEqual(expected);
  });

  it('same date: the log saved last comes first', () => {
    const lifts = [
      { key: 'backSquat' as const, lastLog: { date: '2026-11-29', savedAt: '2026-11-29T19:00Z' } },
      {
        key: 'strictPullUp' as const,
        lastLog: { date: '2026-11-29', savedAt: '2026-11-29T19:05Z' },
      },
    ];
    expect(sortByRecentUse(lifts).map((lift) => lift.key)).toEqual(['strictPullUp', 'backSquat']);
  });

  it('does not change the array it was given', () => {
    const lifts = liftsLoggedOn({ strictPullUp: '2026-11-29' });
    sortByRecentUse(lifts);
    expect(lifts[0].key).toBe('backSquat');
  });
});

describe('sortInLiftOrder', () => {
  it('puts ticked lifts back in the fixed order, whatever order they were ticked in', () => {
    expect(sortInLiftOrder(['strictPullUp', 'deadlift', 'backSquat'])).toEqual([
      'backSquat',
      'deadlift',
      'strictPullUp',
    ]);
  });
});
