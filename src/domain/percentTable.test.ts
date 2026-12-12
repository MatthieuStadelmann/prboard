import { BarKg } from './plates';
import { buildPercentTable, isEveryRowBodyweight, resolveBarKg } from './percentTable';

describe('buildPercentTable', () => {
  it.each<[string, number, BarKg | null, number[]]>([
    ['1RM 25 on the 20 kg bar', 25, 20, [20, 20, 20, 20, 20, 20, 22.5, 22.5]],
    ['1RM 155 on the 20 kg bar', 155, 20, [92.5, 100, 107.5, 115, 125, 132.5, 140, 147.5]],
    ['pull-up 1RM +5', 5, null, [3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5]],
    ['pull-up 1RM +0', 0, null, [0, 0, 0, 0, 0, 0, 0, 0]],
  ])('rows 60 → 95 %%, %s', (_, oneRepMax, bar, expected) => {
    expect(buildPercentTable(oneRepMax, bar).map((row) => row.kg)).toEqual(expected);
  });

  it('1RM 140 on the 20 kg bar, rows with plates', () => {
    expect(buildPercentTable(140, 20)).toEqual([
      { percent: 60, kg: 85, platesPerSide: [20, 10, 2.5] }, // tie with 15 + 15 + 2.5
      { percent: 65, kg: 90, platesPerSide: [20, 15] },
      { percent: 70, kg: 97.5, platesPerSide: [20, 15, 2.5, 1.25] },
      { percent: 75, kg: 105, platesPerSide: [20, 20, 2.5] },
      { percent: 80, kg: 112.5, platesPerSide: [20, 20, 5, 1.25] },
      { percent: 85, kg: 120, platesPerSide: [20, 20, 10] }, // tie with 20 + 15 + 15
      { percent: 90, kg: 125, platesPerSide: [20, 20, 10, 2.5] }, // tie with 20 + 15 + 15 + 2.5
      { percent: 95, kg: 132.5, platesPerSide: [20, 20, 15, 1.25] },
    ]);
  });

  it('1RM 25 on the 20 kg bar: empty bars, then plates on the 95 % row', () => {
    const rows = buildPercentTable(25, 20);
    expect(rows[0]).toEqual({ percent: 60, kg: 20, platesPerSide: [] });
    expect(rows[7]).toEqual({ percent: 95, kg: 22.5, platesPerSide: [1.25] });
  });

  it('never suggests the 1 or the 0.5, nor more than two change plates per side', () => {
    for (let oneRepMaxKg = 20; oneRepMaxKg <= 400; oneRepMaxKg += 0.5) {
      for (const { platesPerSide } of buildPercentTable(oneRepMaxKg, 20)) {
        const changePlates = (platesPerSide ?? []).filter((plate) => plate < 5);
        expect(changePlates.length).toBeLessThanOrEqual(2);
        expect(changePlates.every((plate) => plate === 2.5 || plate === 1.25)).toBe(true);
      }
    }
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

describe('isEveryRowBodyweight', () => {
  it.each<[string, number, BarKg | null, boolean]>([
    ['pull-up 1RM +0', 0, null, true],
    ['pull-up 1RM +0.5 (every row rounds up to +0.5)', 0.5, null, false],
    ['pull-up 1RM +5', 5, null, false],
    ['1RM 25 on the 20 kg bar (empty bars are not bodyweight)', 25, 20, false],
  ])('%s → %s', (_, oneRepMax, bar, expected) => {
    expect(isEveryRowBodyweight(buildPercentTable(oneRepMax, bar))).toBe(expected);
  });
});
