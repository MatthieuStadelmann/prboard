import {
  formatDay,
  formatLoadWithUnit,
  formatMonth,
  formatOneRepMaxSource,
  formatPastDay,
  formatSet,
} from './format';

describe('formatLoadWithUnit', () => {
  it.each([
    [140, '140 kg'],
    [113.5, '113.5 kg'],
    [0, '0 kg'], // section 1: a pull-up without a belt
  ])('%p → %p', (kg, expected) => {
    expect(formatLoadWithUnit(kg)).toBe(expected);
  });
});

describe('formatSet', () => {
  // Requirements section 7, Sessions rows.
  it.each([
    [113.5, 9, '113.5 × 9'],
    [0, 12, '0 × 12'],
  ])('%p × %p → %p', (weightKg, reps, expected) => {
    expect(formatSet({ weightKg, reps })).toBe(expected);
  });
});

describe('formatDay', () => {
  it.each([
    ['2026-11-29', '29 Nov'],
    ['2026-01-05', '5 Jan'],
    ['2026-12-31', '31 Dec'],
  ])('%p → %p', (day, expected) => {
    expect(formatDay(day)).toBe(expected);
  });
});

describe('formatMonth', () => {
  it.each([
    ['2026-12', 'December 2026'],
    ['2027-01', 'January 2027'],
  ])('%p → %p', (month, expected) => {
    expect(formatMonth(month)).toBe(expected);
  });
});

describe('formatOneRepMaxSource', () => {
  it('says tested or estimated, with the day (section 2: "Estimated 29 Nov")', () => {
    expect(formatOneRepMaxSource({ kg: 140, source: 'tested', date: '2026-11-12' })).toBe(
      'Tested 12 Nov',
    );
    expect(formatOneRepMaxSource({ kg: 117.5, source: 'estimated', date: '2026-11-29' })).toBe(
      'Estimated 29 Nov',
    );
  });
});

// Requirements section 7: the year only when it isn't this year.
describe('formatPastDay', () => {
  it.each([
    ['2026-12-17', '2026-12-18', '17 Dec'],
    ['2026-12-18', '2026-12-18', '18 Dec'], // today is a date like any other
    ['2026-01-02', '2026-12-18', '2 Jan'],
    ['2025-11-12', '2026-12-18', '12 Nov 2025'],
    ['2026-12-28', '2027-01-03', '28 Dec 2026'],
  ])('%s on %s → %p', (day, today, expected) => {
    expect(formatPastDay(day, today)).toBe(expected);
  });
});
