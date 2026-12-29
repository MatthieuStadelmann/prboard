import { buildBeltTable, snapToBeltStep } from './beltTable';

const rows = (oneRepMaxKg: number, bodyweightKg: number) =>
  buildBeltTable({ oneRepMaxKg, bodyweightKg }).map(({ kg, percent }) => [kg, percent]);

describe('buildBeltTable', () => {
  it('+5 at 80 kg: every 1.25 plate up to the 1RM', () => {
    expect(rows(5, 80)).toEqual([
      [0, 94],
      [1.25, 96],
      [2.5, 97],
      [3.75, 99],
      [5, 100],
    ]);
  });

  it('+20 at 80 kg: steps of 2.5', () => {
    expect(rows(20, 80)).toEqual([
      [0, 80],
      [2.5, 83],
      [5, 85],
      [7.5, 88],
      [10, 90],
      [12.5, 93],
      [15, 95],
      [17.5, 98],
      [20, 100],
    ]);
  });

  it('a 1RM off the step comes after the last one below it, the only 100 %', () => {
    expect(rows(13, 100).slice(-2)).toEqual([
      [12.5, 99], // 99.56 would round to 100
      [13, 100],
    ]);
  });

  it('+0: the 1RM alone', () => {
    expect(rows(0, 80)).toEqual([[0, 100]]);
  });

  it.each([1.25, 10, 10.5, 20.5, 40, 73.5, 400])('+%p: at most 11 rows, no weight twice', (kg) => {
    const weights = rows(kg, 80).map(([weight]) => weight);
    expect(weights.length).toBeLessThanOrEqual(11);
    expect(new Set(weights).size).toBe(weights.length);
  });
});

describe('snapToBeltStep', () => {
  it.each([
    [2.5, 3.75, 3.75],
    [2.5, 1.25, 1.25],
    [1.25, 0, 0],
    [1, 0, 0], // the stepper stops at 0
    [399.5, 400, 400],
    [2, 0.75, 1.25], // typed 2: down to one plate
    [2, 3.25, 2.5],
    [16, 17.25, 16.25], // a kettlebell
    [16, 14.75, 15],
  ])('%p stepped to %p → %p', (from, to, expected) => {
    expect(snapToBeltStep(from, to)).toBe(expected);
  });
});
