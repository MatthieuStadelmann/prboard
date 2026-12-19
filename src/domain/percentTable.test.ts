import type { Equipment } from './lifts';
import { BarKg } from './plates';
import {
  buildPercentTable,
  findTableBarKg,
  isEveryRowBodyweight,
  mergeSameWeightRows,
  resolveBarKg,
} from './percentTable';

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

describe('findTableBarKg', () => {
  it.each<[string, number | null, Equipment, BarKg | null, BarKg | null]>([
    ['barbell, never toggled', 140, 'barbell', null, 20],
    ['barbell, 1RM below 20', 18, 'barbell', null, 15],
    ['barbell, the choice wins', 140, 'barbell', 15, 15],
    ['barbell without a 1RM: no table', null, 'barbell', 15, null],
    ['pull-ups: no bar', 16, 'bodyweight', null, null],
  ])('%s', (_, oneRepMax, equipment, chosen, expected) => {
    expect(findTableBarKg(oneRepMax, equipment, chosen)).toBe(expected);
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

describe('mergeSameWeightRows', () => {
  const ranges = (oneRepMaxKg: number, barKg: BarKg | null) =>
    mergeSameWeightRows(buildPercentTable(oneRepMaxKg, barKg)).map(
      ({ fromPercent, toPercent, kg }) => [fromPercent, toPercent, kg],
    );

  it('shows a light 1RM on the 20 kg bar as two rows, not "Empty bar" six times', () => {
    expect(ranges(25, 20)).toEqual([
      [60, 85, 20],
      [90, 95, 22.5],
    ]);
  });

  it('keeps the plates of the merged weight', () => {
    const [emptyBar, last] = mergeSameWeightRows(buildPercentTable(25, 20));
    expect(emptyBar.platesPerSide).toEqual([]);
    expect(last.platesPerSide).toEqual([1.25]);
  });

  it('leaves a table with no equal weights as eight rows', () => {
    expect(ranges(155, 20)).toEqual([
      [60, 60, 92.5],
      [65, 65, 100],
      [70, 70, 107.5],
      [75, 75, 115],
      [80, 80, 125],
      [85, 85, 132.5],
      [90, 90, 140],
      [95, 95, 147.5],
    ]);
  });

  it('merges small pull-up weights the same way', () => {
    expect(ranges(5, null)).toEqual([
      [60, 65, 3],
      [70, 75, 3.5],
      [80, 85, 4],
      [90, 95, 4.5],
    ]);
  });
});
