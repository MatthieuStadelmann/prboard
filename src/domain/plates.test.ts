import {
  BarKg,
  buildPlateBreakdown,
  findPlateBreakdown,
  isLoadable,
  MAX_LOAD_KG,
  PLATES_KG,
} from './plates';

describe('isLoadable', () => {
  it.each<[number, BarKg, boolean]>([
    [132.5, 20, true],
    [20, 20, true], // empty bar
    [400, 20, true], // the maximum
    [15, 15, true],
    [20.5, 20, false], // 0.25 per side
    [21.5, 20, false], // 0.75 per side
    [132.6, 20, false], // not a 0.5 kg step
    [15, 20, false], // below the bar
    [400.5, 20, false], // above the maximum
    [NaN, 20, false],
    [Infinity, 20, false],
  ])('%p kg on the %p kg bar → %p', (total, bar, expected) => {
    expect(isLoadable(total, bar)).toBe(expected);
  });
});

describe('buildPlateBreakdown', () => {
  it.each<[number, BarKg, number[]]>([
    [20, 20, []],
    [21, 20, [0.5]],
    [22.5, 20, [1.25]],
    [23, 20, [1, 0.5]], // biggest-first would take 1.25 and get stuck
    [24, 20, [1, 1]],
    [24.5, 20, [1.25, 1]],
    [30, 15, [5, 2.5]],
    [60, 20, [20]],
    [70, 20, [20, 5]], // tie with 15 + 10
    [80, 20, [20, 10]], // tie with 15 + 15
    [110, 20, [20, 20, 5]], // no 25s; tie with 20 + 15 + 10
    [113.5, 20, [20, 20, 5, 1.25, 0.5]],
    [131, 20, [20, 20, 15, 0.5]],
    [132.5, 20, [20, 20, 15, 1.25]],
    [400, 20, [20, 20, 20, 20, 20, 20, 20, 20, 20, 10]],
  ])('%p kg on the %p kg bar → per side %p', (total, bar, expected) => {
    expect(buildPlateBreakdown(total, bar)).toEqual(expected);
  });

  it.each<[number, BarKg, RegExp]>([
    [20.5, 20, /can't be made/],
    [21.5, 20, /can't be made/],
    [15.5, 15, /can't be made/],
    [113.4, 20, /round it first/],
    [15, 20, /below the 20 kg bar/],
    [400.5, 20, /above 400/],
    [NaN, 20, /round it first/],
  ])('%p kg on the %p kg bar throws', (total, bar, message) => {
    expect(() => buildPlateBreakdown(total, bar)).toThrow(message);
  });

  describe.each<BarKg>([20, 15])('every load on the %p kg bar', (bar) => {
    const totals = Array.from({ length: (MAX_LOAD_KG - bar) * 2 + 1 }, (_, i) => bar + i / 2);
    const loadable = totals.filter((total) => isLoadable(total, bar));

    it('only bar + 0.5 and bar + 1.5 are not loadable', () => {
      expect(totals.filter((total) => !isLoadable(total, bar))).toEqual([bar + 0.5, bar + 1.5]);
    });

    it('adds up, heaviest first, never more plates than biggest-first', () => {
      for (const total of loadable) {
        const side = buildPlateBreakdown(total, bar);
        expect(bar + 2 * side.reduce((sum, plate) => sum + plate, 0)).toBe(total);
        expect(side).toEqual([...side].sort((a, b) => b - a));

        let rest = (total - bar) / 2;
        let greedyCount = 0;
        for (const plate of PLATES_KG) {
          while (rest >= plate) {
            rest -= plate;
            greedyCount++;
          }
        }
        if (rest === 0) expect(side.length).toBeLessThanOrEqual(greedyCount);
      }
    });
  });
});

describe('findPlateBreakdown', () => {
  it('gives the plates per side of a loadable load', () => {
    expect(findPlateBreakdown(142.5, 20)).toEqual([20, 20, 20, 1.25]);
    expect(findPlateBreakdown(20, 20)).toEqual([]);
  });

  it.each<[number, BarKg]>([
    [21.5, 20], // 0.75 per side
    [141.3, 20], // not a 0.5 kg step
    [18, 20], // below the bar
  ])('gives null for %p kg on the %p kg bar', (total, bar) => {
    expect(findPlateBreakdown(total, bar)).toBeNull();
  });
});
