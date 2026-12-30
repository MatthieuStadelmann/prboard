import { strings } from '@/strings';
import { countsOnlySingles, LiftGroup, LiftKey, LIFTS, sortByName } from './lifts';
import { barbell, olympic, pullUp } from './testing/liftKinds';

const ENGLISH_NAMES = strings.lifts.names;

describe('countsOnlySingles', () => {
  it('holds for the Olympic lifts, not for the Strength ones', () => {
    expect(countsOnlySingles(olympic)).toBe(true);
    expect(countsOnlySingles(barbell)).toBe(false);
    expect(countsOnlySingles(pullUp)).toBe(false);
  });
});

describe('sortByName', () => {
  // Requirements section 7: alphabetical by the name shown, for now.
  it.each<[LiftGroup, string[]]>([
    [
      'strength',
      [
        'Back Squat',
        'Bench Press',
        'Deadlift',
        'Front Squat',
        'Push Press',
        'Strict Press',
        'Strict Pull-Up',
        'Thruster',
      ],
    ],
    [
      'olympic',
      ['Clean', 'Clean & Jerk', 'Jerk', 'Overhead Squat', 'Power Clean', 'Power Snatch', 'Snatch'],
    ],
  ])('puts the %s lifts A to Z', (group, expected) => {
    const lifts = sortByName(
      LIFTS.filter((lift) => lift.group === group),
      (key) => ENGLISH_NAMES[key],
    );
    expect(lifts.map((lift) => ENGLISH_NAMES[lift.key])).toEqual(expected);
  });

  it('sorts by the names it is given, so a translated list follows its own names', () => {
    const german: Partial<Record<LiftKey, string>> = {
      backSquat: 'Kniebeuge',
      deadlift: 'Kreuzheben',
      benchPress: 'Bankdrücken',
    };
    const lifts = [
      { key: 'backSquat' as const },
      { key: 'deadlift' as const },
      { key: 'benchPress' as const },
    ];
    expect(sortByName(lifts, (key) => german[key]!).map((lift) => lift.key)).toEqual([
      'benchPress',
      'backSquat',
      'deadlift',
    ]);
  });

  it('does not change the array it was given', () => {
    const lifts = [{ key: 'strictPullUp' as const }, { key: 'backSquat' as const }];
    sortByName(lifts, (key) => ENGLISH_NAMES[key]);
    expect(lifts[0].key).toBe('strictPullUp');
  });
});
