import { Equipment } from './lifts';
import { calculateOneRepMax, calculateOneRepMaxCappingReps, OneRepMax } from './oneRepMax';

describe('calculateOneRepMax', () => {
  it.each<[number, number, Equipment, OneRepMax | null]>([
    [140, 1, 'barbell', { kg: 140, source: 'tested' }],
    [132.5, 1, 'barbell', { kg: 132.5, source: 'tested' }],
    [100, 5, 'barbell', { kg: 116.5, source: 'estimated' }], // 116.67, down
    [101, 5, 'barbell', { kg: 117.5, source: 'estimated' }], // 117.83, down, not 118
    [90, 3, 'barbell', { kg: 99, source: 'estimated' }], // exactly 99
    [100, 8, 'barbell', { kg: 126.5, source: 'estimated' }], // 126.67, down
    [100, 9, 'barbell', null], // above 8 reps: no estimate
    [100, 15, 'barbell', null], // would claim 150
    [0, 14, 'bodyweight', null], // pull-up AMRAP
    [400, 8, 'barbell', { kg: 400, source: 'estimated' }], // 506, capped at 400 (O6)
    [15, 1, 'barbell', { kg: 15, source: 'tested' }], // the lightest bar
    [0, 1, 'bodyweight', { kg: 0, source: 'tested' }],
  ])('%p kg × %p (%s) → %p', (weight, reps, equipment, expected) => {
    expect(calculateOneRepMax(weight, reps, equipment, null)).toEqual(expected);
  });

  it.each<[number, number, Equipment, RegExp]>([
    [12, 5, 'barbell', /below the lightest bar: 12/],
    [100, 0, 'barbell', /Reps must be a whole number of 1 or more/],
    [100, 2.5, 'barbell', /Reps must be a whole number of 1 or more/],
    [100, NaN, 'barbell', /Reps must be a whole number of 1 or more/],
    [NaN, 5, 'barbell', /not a number/],
    [-2.5, 5, 'bodyweight', /below 0/],
    [400.5, 1, 'barbell', /above 400/],
  ])('%p kg × %p (%s) throws', (weight, reps, equipment, message) => {
    expect(() => calculateOneRepMax(weight, reps, equipment, null)).toThrow(message);
  });
});

// Requirements section 2: Epley on bodyweight + belt, the bodyweight off again.
describe('calculateOneRepMax, pull-ups', () => {
  it.each<[number, number, number | null, OneRepMax | null]>([
    [0, 5, 80, { kg: 13, source: 'estimated' }], // 93.33 − 80, down
    [0, 8, 80, { kg: 21, source: 'estimated' }], // 101.33 − 80
    [5, 3, 80, { kg: 13.5, source: 'estimated' }], // 85 × 1.1 = 93.5
    [20, 5, 80.5, { kg: 36.5, source: 'estimated' }], // 117.25 − 80.5 = 36.75, down
    [0, 9, 80, null], // above 8 reps
    [0, 1, 80, { kg: 0, source: 'tested' }], // a single is the belt itself
    [10, 1, null, { kg: 10, source: 'tested' }], // no bodyweight needed for a single
    [10, 5, null, null], // bodyweight not known: no estimate
  ])('+%p × %p at %p kg → %p', (weight, reps, bodyweight, expected) => {
    expect(calculateOneRepMax(weight, reps, 'bodyweight', bodyweight)).toEqual(expected);
  });
});

describe('calculateOneRepMaxCappingReps', () => {
  it('counts 9 reps or more as 8, and leaves fewer alone', () => {
    expect(calculateOneRepMaxCappingReps(120, 10, 'barbell', null)).toEqual({
      kg: 152,
      source: 'estimated',
    });
    expect(calculateOneRepMaxCappingReps(120, 8, 'barbell', null)).toEqual({
      kg: 152,
      source: 'estimated',
    });
    expect(calculateOneRepMaxCappingReps(120, 6, 'barbell', null)).toEqual({
      kg: 144,
      source: 'estimated',
    });
  });

  it('refuses what calculateOneRepMax refuses', () => {
    expect(() => calculateOneRepMaxCappingReps(10, 10, 'barbell', null)).toThrow('lightest bar');
  });
});
