import { BarKg } from './plates';
import { buildPercentTable, resolveBarKg } from './percentTable';

describe('buildPercentTable', () => {
  it.each<[string, number, BarKg | null, number[]]>([
    ['1RM 25 on the 20 kg bar', 25, 20, [20, 20, 20, 20, 20, 21, 22.5, 23.5]],
    ['pull-up 1RM +5', 5, null, [3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5]],
    ['pull-up 1RM +0', 0, null, [0, 0, 0, 0, 0, 0, 0, 0]],
  ])('rows 60 → 95 %%, %s', (_, oneRepMax, bar, expected) => {
    expect(buildPercentTable(oneRepMax, bar).map((row) => row.kg)).toEqual(expected);
  });

  it('1RM 140 on the 20 kg bar, rows with plates', () => {
    expect(buildPercentTable(140, 20)).toEqual([
      { percent: 60, kg: 84, platesPerSide: [20, 10, 1, 1] }, // tie with 15 + 15 + 1 + 1
      { percent: 65, kg: 91, platesPerSide: [20, 15, 0.5] },
      { percent: 70, kg: 98, platesPerSide: [20, 15, 2.5, 1, 0.5] },
      { percent: 75, kg: 105, platesPerSide: [20, 20, 2.5] },
      { percent: 80, kg: 112, platesPerSide: [20, 20, 5, 1] },
      { percent: 85, kg: 119, platesPerSide: [20, 20, 5, 2.5, 1, 1] }, // tie with 20 + 15 + 10 + …
      { percent: 90, kg: 126, platesPerSide: [20, 20, 10, 2.5, 0.5] }, // tie with 20 + 15 + 15 + …
      { percent: 95, kg: 133, platesPerSide: [20, 20, 15, 1, 0.5] },
    ]);
  });

  it('1RM 25 on the 20 kg bar: empty bars, then plates on the 95 % row', () => {
    const rows = buildPercentTable(25, 20);
    expect(rows[0]).toEqual({ percent: 60, kg: 20, platesPerSide: [] });
    expect(rows[7]).toEqual({ percent: 95, kg: 23.5, platesPerSide: [1.25, 0.5] });
  });

  it('pull-ups have no plates per side', () => {
    expect(buildPercentTable(20, null).every((row) => row.platesPerSide === null)).toBe(true);
  });

  it('throws for a 1RM above 400', () => {
    expect(() => buildPercentTable(400.5, 20)).toThrow(/between 0 and 400/);
  });
});

describe('resolveBarKg', () => {
  it.each<[number, BarKg | null, BarKg]>([
    [18, null, 15], // never toggled, 1RM below 20
    [20, null, 20], // never toggled, 1RM 20
    [140, null, 20],
    [18, 20, 20], // the user's choice wins
    [140, 15, 15], // the user's choice wins
  ])('1RM %p, chosen %p → bar %p', (oneRepMax, chosen, expected) => {
    expect(resolveBarKg(oneRepMax, chosen)).toBe(expected);
  });
});
