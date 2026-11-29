import { calculatePercentLoad, roundLoad } from './loads';
import { BarKg } from './plates';

describe('roundLoad', () => {
  it.each([
    [60, 60],
    [113.4, 113.5],
    [113.6, 113.5],
    [113.8, 114],
    [113.25, 113], // half-step goes down
    [113.75, 113.5], // half-step goes down
    [100 * 0.65, 65], // float noise ignored
    [60.75000000000001, 60.5], // noise above a half-step still goes down
  ])('%p → %p', (input, expected) => {
    expect(roundLoad(input)).toBe(expected);
  });
});

describe('calculatePercentLoad', () => {
  it.each<[number, number, BarKg | null, number]>([
    [75, 81, 20, 60.5], // 75 * 0.81 would give 60.75000000000001
    [140, 81, 20, 113.5],
    [27, 80, 20, 21], // 21.5 can't be loaded, go down
    [25, 60, 20, 20], // below the bar → the bar
    [20, 5, 15, 15],
    [20, 81, null, 16], // pull-up: 81 % of +20 = +16.2
    [0, 80, null, 0], // pull-up 1RM +0: bodyweight
    [0.5, 60, null, 0.5], // 0.3 rounds up
  ])('%p kg × %p %% (bar %p) → %p', (oneRepMax, percent, bar, expected) => {
    expect(calculatePercentLoad(oneRepMax, percent, bar)).toBe(expected);
  });

  it('400 kg × 95 % stays under the maximum', () => {
    expect(calculatePercentLoad(400, 95, 20)).toBe(380);
  });

  it.each<[number, number, RegExp]>([
    [NaN, 80, /1RM must be between 0 and 400/],
    [-5, 80, /1RM must be between 0 and 400/],
    [400.5, 80, /1RM must be between 0 and 400/], // the 1RM is capped at 400 (O6)
    [100, 0, /Percent must be above 0/],
    [100, NaN, /Percent must be above 0/],
    [400, 101, /Load is above 400/],
  ])('%p kg × %p %% throws', (oneRepMax, percent, message) => {
    expect(() => calculatePercentLoad(oneRepMax, percent, 20)).toThrow(message);
  });
});
