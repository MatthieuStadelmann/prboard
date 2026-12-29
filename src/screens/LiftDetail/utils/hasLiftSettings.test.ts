import type { Equipment } from '@/domain/lifts';
import type { BarKg } from '@/domain/plates';
import { hasLiftSettings } from './hasLiftSettings';

describe('hasLiftSettings', () => {
  it.each<[string, BarKg | null, Equipment, boolean, boolean]>([
    ['a bar, not the last lift', 20, 'barbell', false, true],
    ['a bar on the last lift: the bar alone', 15, 'barbell', true, true],
    ['no 1RM, not the last lift: Hide alone', null, 'barbell', false, true],
    ['no 1RM on the last lift: nothing, no "…"', null, 'barbell', true, false],
    ['pull-ups on the last lift: the bodyweight', null, 'bodyweight', true, true],
  ])('%s', (_, barKg, equipment, isLastInGroup, expected) => {
    expect(hasLiftSettings({ barKg, equipment, isLastInGroup })).toBe(expected);
  });
});
