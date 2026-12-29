import type { Equipment } from './lifts';
import { readTypedBodyweight, readTypedWeight, TypedWeight } from './typedWeight';

describe('readTypedWeight', () => {
  // Requirements section 2, Cases ("typed …"), plus input edges.
  it.each<[string, Equipment, TypedWeight]>([
    ['132.7', 'barbell', { kind: 'weight', kg: 132.5 }],
    ['132.75', 'barbell', { kind: 'weight', kg: 132.5 }], // half-step goes down
    ['14.8', 'barbell', { kind: 'weight', kg: 15 }], // rounded first, then checked
    ['500', 'barbell', { kind: 'aboveMax' }],
    ['10', 'barbell', { kind: 'belowLightestBar' }],
    ['0', 'bodyweight', { kind: 'weight', kg: 0 }],
    ['1,25', 'bodyweight', { kind: 'weight', kg: 1.25 }],
    ['3.75', 'bodyweight', { kind: 'weight', kg: 3.75 }],
    ['16.3', 'bodyweight', { kind: 'weight', kg: 16.25 }],
    ['0.5', 'bodyweight', { kind: 'weight', kg: 0.5 }],
    ['0.75', 'bodyweight', { kind: 'noPlateMakesIt' }],
    ['0.25', 'bodyweight', { kind: 'noPlateMakesIt' }],
    ['3.75', 'barbell', { kind: 'belowLightestBar' }],
    ['140', 'barbell', { kind: 'weight', kg: 140 }],
    ['132,5', 'barbell', { kind: 'weight', kg: 132.5 }], // comma decimal
    [' 140 ', 'barbell', { kind: 'weight', kg: 140 }],
    ['400.2', 'barbell', { kind: 'weight', kg: 400 }],
    ['400.3', 'barbell', { kind: 'aboveMax' }], // rounds to 400.5
    ['', 'barbell', { kind: 'empty' }],
    ['   ', 'bodyweight', { kind: 'empty' }],
    ['abc', 'barbell', { kind: 'notANumber' }],
    ['1.2.3', 'barbell', { kind: 'notANumber' }],
    ['-5', 'bodyweight', { kind: 'notANumber' }],
  ])('%p (%s) → %p', (text, equipment, expected) => {
    expect(readTypedWeight(text, equipment)).toEqual(expected);
  });
});

describe('readTypedBodyweight', () => {
  it.each([
    ['80', { kind: 'weight', kg: 80 }],
    ['80,3', { kind: 'weight', kg: 80.5 }],
    ['30', { kind: 'weight', kg: 30 }],
    ['250', { kind: 'weight', kg: 250 }],
    ['8', { kind: 'bodyweightOutOfRange' }], // on the way to 80
    ['251', { kind: 'bodyweightOutOfRange' }],
    ['', { kind: 'empty' }],
    ['-80', { kind: 'notANumber' }],
  ])('%p → %p', (text, expected) => {
    expect(readTypedBodyweight(text)).toEqual(expected);
  });
});
