import type { Equipment } from '@/domain/lifts';
import {
  formatDay,
  formatLoad,
  formatLoadShort,
  formatLoadUnit,
  formatLoadWithUnit,
  formatMonth,
  formatOneRepMaxSource,
  formatSet,
  readsAsBodyweight,
} from './format';

describe('formatLoadShort', () => {
  it('writes the belt weight with a plus, +0 included', () => {
    expect(formatLoadShort(113.5, 'barbell')).toBe('113.5');
    expect(formatLoadShort(16, 'bodyweight')).toBe('+16');
    expect(formatLoadShort(0, 'bodyweight')).toBe('+0');
  });
});

describe('formatLoad', () => {
  it.each<[number, Equipment, string]>([
    [113.5, 'barbell', '113.5'],
    [140, 'barbell', '140'],
    [16, 'bodyweight', '+16'],
    [0.5, 'bodyweight', '+0.5'],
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
    [16, 'bodyweight', '+16 kg'],
    [0, 'bodyweight', 'Bodyweight'],
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(formatLoadWithUnit(kg, equipment)).toBe(expected);
  });
});

describe('formatSet', () => {
  // Requirements section 7, Last sessions rows.
  it.each<[number, number, Equipment, string]>([
    [113.5, 9, 'barbell', '113.5 × 9'],
    [16, 3, 'bodyweight', '+16 × 3'],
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

describe('readsAsBodyweight', () => {
  it.each<[number, Equipment, boolean]>([
    [0, 'bodyweight', true],
    [0.5, 'bodyweight', false],
    [16, 'bodyweight', false],
    [20, 'barbell', false],
  ])('%p (%s) → %p', (kg, equipment, expected) => {
    expect(readsAsBodyweight(kg, equipment)).toBe(expected);
  });
});
