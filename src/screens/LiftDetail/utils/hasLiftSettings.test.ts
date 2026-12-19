import type { BarKg } from '@/domain/plates';
import { hasLiftSettings } from './hasLiftSettings';

describe('hasLiftSettings', () => {
  it.each<[string, BarKg | null, boolean, boolean]>([
    ['a bar, not the last lift', 20, false, true],
    ['a bar on the last lift: the bar alone', 15, true, true],
    ['no bar (pull-ups, no 1RM), not the last lift: Hide alone', null, false, true],
    ['no bar on the last lift: nothing, no "…"', null, true, false],
  ])('%s', (_, barKg, isLastOnList, expected) => {
    expect(hasLiftSettings({ barKg, isLastOnList })).toBe(expected);
  });
});
