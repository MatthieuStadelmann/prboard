import { calculatePercentLoad, roundToHalfKilo, roundToStep } from './loads';
import { BarKg } from './plates';

describe('roundToStep', () => {
  it.each([
    [60, 2.5, 60],
    [113.4, 2.5, 112.5],
    [114.8, 2.5, 115],
    [116.25, 2.5, 115], // midpoint goes down
    [118.75, 2.5, 117.5], // midpoint goes down
    [116.25000000000001, 2.5, 115], // noise above a midpoint still goes down
    [0.3, 2.5, 0],
    [16.2, 1.25, 16.25],
    [19.375, 1.25, 18.75], // midpoint goes down
    [113.25, 0.5, 113],
    [0, 0.5, 0], // toBe tells 0 from -0: a bodyweight load never shows "-0"
  ])('%p on a %p step → %p', (kg, step, expected) => {
    expect(roundToStep(kg, step)).toBe(expected);
  });

  it('keeps NaN', () => {
    expect(roundToStep(NaN, 2.5)).toBeNaN();
  });
});

describe('roundToHalfKilo', () => {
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
    expect(roundToHalfKilo(input)).toBe(expected);
  });
});

describe('calculatePercentLoad', () => {
  it.each<[number, number, BarKg, number]>([
    // Barbell: the nearest 2.5 kg (requirements section 1).
    [140, 81, 20, 112.5], // 113.4
    [140, 82, 20, 115], // 114.8
    [140, 83, 20, 115], // 116.2: the same bar as 82 %
    [155, 65, 20, 100], // 100.75
    [155, 75, 20, 115], // 116.25 is a midpoint: down
    [27, 80, 20, 22.5], // 21.6
    [25, 60, 20, 20], // below the bar → the bar
    [20, 5, 15, 15],
    // Never above the 1RM: 140 or 117.5 would be a PR nobody lifted.
    [139, 100, 20, 139],
    [116.5, 100, 20, 116.5],
    [21.5, 100, 20, 21], // 21.5 can't be loaded
    [18, 100, 20, 20], // the bar still wins
  ])('%p kg × %p %% (bar %p) → %p', (oneRepMax, percent, bar, expected) => {
    expect(calculatePercentLoad({ oneRepMaxKg: oneRepMax, barKg: bar }, percent)).toBe(expected);
  });

  // Requirements section 3: the % counts bodyweight + belt.
  it.each([
    [20, 80, 80, 0], // 80 of 100 kg: bodyweight is enough
    [20, 80, 81, 1.25], // 81 − 80
    [50, 100, 80, 20], // 120 of 150 kg
    [51, 100, 100, 51], // 51.25 would beat the 1RM
    [20, 80, 90, 10],
    [20, 80, 100, 20],
    [20, 80, 60, 0], // never below 0
    [12, 80.5, 95, 7.5], // 87.875 − 80.5 = 7.375
    [0, 80, 95, 0],
  ])('pull-up +%p at %p kg × %p %% → %p', (oneRepMaxKg, bodyweightKg, percent, expected) => {
    expect(calculatePercentLoad({ oneRepMaxKg, bodyweightKg }, percent)).toBe(expected);
  });

  it('400 kg × 95 % stays under the maximum', () => {
    expect(calculatePercentLoad({ oneRepMaxKg: 400, barKg: 20 }, 95)).toBe(380);
  });

  it.each<[number, number, RegExp]>([
    [NaN, 80, /1RM must be between 0 and 400/],
    [-5, 80, /1RM must be between 0 and 400/],
    [400.5, 80, /1RM must be between 0 and 400/], // the 1RM is capped at 400 (O6)
    [100, 0, /Percent must be above 0, up to 100/],
    [100, NaN, /Percent must be above 0, up to 100/],
    [140, 101, /Percent must be above 0, up to 100/],
  ])('%p kg × %p %% throws', (oneRepMax, percent, message) => {
    expect(() => calculatePercentLoad({ oneRepMaxKg: oneRepMax, barKg: 20 }, percent)).toThrow(
      message,
    );
  });
});
