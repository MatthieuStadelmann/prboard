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

  it.each<[string, number, BarKg | null, number[]]>([
    ['1RM 25 on the 20 kg bar', 25, 20, [20, 20, 20, 20, 20, 21, 22.5, 23.5]],
    ['pull-up 1RM +5', 5, null, [3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5]],
    ['pull-up 1RM +0', 0, null, [0, 0, 0, 0, 0, 0, 0, 0]],
  ])('%% table rows 60 → 95 %%, %s', (_, oneRepMax, bar, expected) => {
    const percents = [60, 65, 70, 75, 80, 85, 90, 95];
    expect(percents.map((percent) => calculatePercentLoad(oneRepMax, percent, bar))).toEqual(
      expected,
    );
  });

  it.each<[number, number]>([
    [NaN, 80],
    [-5, 80],
    [100, 0],
    [100, NaN],
  ])('%p kg × %p %% throws', (oneRepMax, percent) => {
    expect(() => calculatePercentLoad(oneRepMax, percent, 20)).toThrow();
  });

  it('throws above 400 kg', () => {
    expect(() => calculatePercentLoad(500, 95, 20)).toThrow(/above 400/);
  });
});
