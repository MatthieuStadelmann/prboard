import { findHeaviestSet, haveSameSets, LoggedSet } from './logs';

/** `'113.5 × 5, 113.5 × 9'` → sets. */
const toSets = (text: string): LoggedSet[] =>
  text.split(',').map((set) => {
    const [weightKg, reps] = set.split('×').map(Number);
    return { weightKg, reps };
  });

describe('findHeaviestSet', () => {
  // Requirements section 7, Last sessions cases.
  it.each([
    ['113.5 × 5, 113.5 × 5, 113.5 × 9', { weightKg: 113.5, reps: 9 }],
    ['112.5 × 5, 112.5 × 5, 112.5 × 5', { weightKg: 112.5, reps: 5 }],
    ['110 × 3, 115 × 2, 115 × 1', { weightKg: 115, reps: 2 }], // more reps wins the tie
    ['16 × 3, 16 × 3, 0 × 9', { weightKg: 16, reps: 3 }], // pull-ups
    ['0 × 12', { weightKg: 0, reps: 12 }], // bodyweight only
  ])('%s → %p', (sets, expected) => {
    expect(findHeaviestSet(toSets(sets))).toEqual(expected);
  });

  it('throws for a log with no sets', () => {
    expect(() => findHeaviestSet([])).toThrow('at least one set');
  });
});

describe('haveSameSets', () => {
  it.each([
    ['145 × 1', '145 × 1', true],
    ['113.5 × 5, 113.5 × 9', '113.5 × 5, 113.5 × 9', true],
    ['145 × 1', '142 × 1', false], // weight changed
    ['113.5 × 5', '113.5 × 4', false], // reps changed
    ['113.5 × 5, 113.5 × 9', '113.5 × 9, 113.5 × 5', false], // order changed
    ['113.5 × 5', '113.5 × 5, 113.5 × 5', false], // a set added
  ])('%s vs %s → %p', (before, after, expected) => {
    expect(haveSameSets(toSets(before), toSets(after))).toBe(expected);
  });
});
