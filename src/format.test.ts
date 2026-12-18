import type { Equipment } from '@/domain/lifts';
import {
  formatDay,
  formatLoad,
  formatLoadUnit,
  formatLoadWithUnit,
  formatMonth,
  formatOneRepMaxSource,
  formatPastDay,
  formatSet,
} from './format';

describe('formatLoad', () => {
  it.each<[number, Equipment, string]>([
    [113.5, 'barbell', '113.5'],
    [140, 'barbell', '140'],
    [16, 'bodyweight', '16'], // section 1: no "+" on the belt weight
    [0.5, 'bodyweight', '0.5'],
    [0, 'bodyweight', 'Bodyweight'], // section 1: 0 is written "Bodyweight"
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(formatLoad(kg, equipment)).toBe(expected);
  });
});

describe('formatLoadUnit', () => {
  it.each<[number, Equipment, string]>([
    [140, 'barbell', 'kg'],
    [16, 'bodyweight', 'kg'],
    [0, 'bodyweight', ''], // "Bodyweight" is a word: no unit after it
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(formatLoadUnit(kg, equipment)).toBe(expected);
  });
});

describe('formatLoadWithUnit', () => {
  it.each<[number, Equipment, string]>([
    [145, 'barbell', '145 kg'],
    [16, 'bodyweight', '16 kg'],
    [0, 'bodyweight', 'Bodyweight'],
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(formatLoadWithUnit(kg, equipment)).toBe(expected);
  });
});

describe('formatSet', () => {
  // Requirements section 7, Last sessions rows.
  it.each<[number, number, Equipment, string]>([
    [113.5, 9, 'barbell', '113.5 × 9'],
    [16, 3, 'bodyweight', '16 × 3'],
    [0, 12, 'bodyweight', 'Bodyweight × 12'],
  ])('%p × %p (%s) → %p', (weightKg, reps, equipment, expected) => {
    expect(formatSet({ weightKg, reps }, equipment)).toBe(expected);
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
