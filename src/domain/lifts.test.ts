import {
  Equipment,
  isBodyweightOnly,
  LiftKey,
  LIFTS,
  sortByName,
  sortInLiftOrder,
  toggleVisibleLift,
} from './lifts';

const ENGLISH_NAMES: Record<LiftKey, string> = {
  backSquat: 'Back Squat',
  frontSquat: 'Front Squat',
  strictPress: 'Strict Press',
  benchPress: 'Bench Press',
  deadlift: 'Deadlift',
  strictPullUp: 'Strict Pull-Up',
};

describe('sortByName', () => {
  // Requirements section 7: alphabetical by the name shown, for now.
  it('puts the six lifts A to Z', () => {
    expect(sortByName(LIFTS, (key) => ENGLISH_NAMES[key]).map((lift) => lift.key)).toEqual([
      'backSquat',
      'benchPress',
      'deadlift',
      'frontSquat',
      'strictPress',
      'strictPullUp',
    ]);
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

describe('sortInLiftOrder', () => {
  it('puts ticked lifts back in the fixed order, whatever order they were ticked in', () => {
    expect(sortInLiftOrder(['strictPullUp', 'deadlift', 'backSquat'])).toEqual([
      'backSquat',
      'deadlift',
      'strictPullUp',
    ]);
  });
});

describe('isBodyweightOnly', () => {
  it.each<[number, Equipment, boolean]>([
    [0, 'bodyweight', true],
    [0.5, 'bodyweight', false],
    [16, 'bodyweight', false],
    [0, 'barbell', false],
    [20, 'barbell', false],
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(isBodyweightOnly(kg, equipment)).toBe(expected);
  });
});

describe('toggleVisibleLift', () => {
  it('ticks a hidden lift back in its LIFTS place', () => {
    expect(toggleVisibleLift(['deadlift'], 'backSquat')).toEqual(['backSquat', 'deadlift']);
  });

  it('unticks a lift', () => {
    expect(toggleVisibleLift(['backSquat', 'deadlift'], 'backSquat')).toEqual(['deadlift']);
  });

  it('refuses to untick the last lift: the list is never empty', () => {
    expect(toggleVisibleLift(['deadlift'], 'deadlift')).toBeNull();
  });
});
