import { fromCalendarDay, toCalendarDay } from './dates';

describe('toCalendarDay', () => {
  it.each([
    [new Date(2026, 10, 29, 18, 0), '2026-11-29'],
    [new Date(2026, 10, 30, 0, 30), '2026-11-30'], // after midnight: the new day
    [new Date(2026, 0, 5, 9, 0), '2026-01-05'], // zero-padded
    [new Date(2026, 11, 31, 23, 59), '2026-12-31'],
  ])('%p → %p', (date, expected) => {
    expect(toCalendarDay(date)).toBe(expected);
  });
});

describe('fromCalendarDay', () => {
  it('gives local midnight of that day, and back', () => {
    const date = fromCalendarDay('2026-11-29');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
      2026, 10, 29, 0,
    ]);
    expect(toCalendarDay(date)).toBe('2026-11-29');
  });
});
