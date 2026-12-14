import { endsOnAmrap, findHeaviestSet, haveSameSets, LoggedSet } from './logs';

/** `'113.5 × 5, 113.5 × 9'` → sets. */
const toSets = (text: string): LoggedSet[] =>
  text.split(',').map((set) => {
    const [weightKg, reps] = set.split('×').map(Number);
    return { weightKg, reps, isAmrap: false };
  });

describe('findHeaviestSet', () => {
  // Requirements section 7, Last sessions cases.
  it.each([
    ['113.5 × 5, 113.5 × 5, 113.5 × 9', { weightKg: 113.5, reps: 9, isAmrap: false }],
    ['112.5 × 5, 112.5 × 5, 112.5 × 5', { weightKg: 112.5, reps: 5, isAmrap: false }],
    ['110 × 3, 115 × 2, 115 × 1', { weightKg: 115, reps: 2, isAmrap: false }], // more reps wins the tie
    ['16 × 3, 16 × 3, 0 × 9', { weightKg: 16, reps: 3, isAmrap: false }], // pull-ups
    ['0 × 12', { weightKg: 0, reps: 12, isAmrap: false }], // bodyweight only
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

describe('AMRAP marker', () => {
  const amrap = (sets: LoggedSet[]): LoggedSet[] =>
    sets.map((set, index) => ({ ...set, isAmrap: index === sets.length - 1 }));

  it('a marker flipped is a change: PR detection runs again', () => {
    const plain = toSets('120 × 5, 120 × 5, 120 × 8');
    expect(haveSameSets(plain, amrap(plain))).toBe(false);
  });

  it('a log ends on an AMRAP only when its last set is marked', () => {
    expect(endsOnAmrap(amrap(toSets('120 × 5, 120 × 8')))).toBe(true);
    expect(endsOnAmrap(toSets('120 × 5, 120 × 8'))).toBe(false);
    expect(endsOnAmrap([])).toBe(false);
  });
});
