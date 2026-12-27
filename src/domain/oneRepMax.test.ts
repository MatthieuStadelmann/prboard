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
    [0, 8, 'bodyweight', null], // bodyweight for reps: no estimate
    [0, 2, 'bodyweight', null],
    [0, 1, 'bodyweight', { kg: 0, source: 'tested' }],
    [20, 3, 'bodyweight', { kg: 22, source: 'estimated' }], // +20 on the belt × 3
  ])('%p kg × %p (%s) → %p', (weight, reps, equipment, expected) => {
    expect(calculateOneRepMax(weight, reps, equipment)).toEqual(expected);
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
    expect(() => calculateOneRepMax(weight, reps, equipment)).toThrow(message);
  });
});

describe('calculateOneRepMaxCappingReps', () => {
  it('counts 9 reps or more as 8, and leaves fewer alone', () => {
    expect(calculateOneRepMaxCappingReps(120, 10, 'barbell')).toEqual({
      kg: 152,
      source: 'estimated',
    });
    expect(calculateOneRepMaxCappingReps(120, 8, 'barbell')).toEqual({
      kg: 152,
      source: 'estimated',
    });
    expect(calculateOneRepMaxCappingReps(120, 6, 'barbell')).toEqual({
      kg: 144,
      source: 'estimated',
    });
  });

  it('refuses what calculateOneRepMax refuses', () => {
    expect(() => calculateOneRepMaxCappingReps(10, 10, 'barbell')).toThrow('lightest bar');
  });
});
