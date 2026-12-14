// How numbers and dates are written on screen. Words come from strings.ts.
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import type { OneRepMax } from '@/domain/oneRepMax';
import { strings } from '@/strings';

/** 113.5 → '113.5', 140 → '140' (no trailing '.0'). */
export const formatKg = (kg: number): string => String(kg);

/**
 * Whether a load is written as the word "Bodyweight" (a pull-up's +0) rather than a
 * number. Big-number slots show the word smaller (section 7).
 */
export const readsAsBodyweight = (kg: number, equipment: Equipment): boolean =>
  equipment === 'bodyweight' && kg === 0;

/**
 * A load as the lift counts it: the total on a barbell ('113.5'), the weight on the
 * belt for pull-ups ('+16'), 'Bodyweight' for +0.
 */
export const formatLoad = (kg: number, equipment: Equipment): string => {
  if (equipment === 'barbell') return formatKg(kg);
  return readsAsBodyweight(kg, equipment) ? strings.common.bodyweight : `+${formatKg(kg)}`;
};

/** A load in a stepper, where 'Bodyweight' doesn't fit: '113.5', '+16', '+0'. */
export const formatLoadShort = (kg: number, equipment: Equipment): string =>
  equipment === 'barbell' ? formatKg(kg) : `+${formatKg(kg)}`;

/** The unit after a load: 'kg', or nothing after the word 'Bodyweight' (a pull-up's +0). */
export const formatLoadUnit = (kg: number, equipment: Equipment): string =>
  readsAsBodyweight(kg, equipment) ? '' : strings.common.kg;

/** A load with its unit, for sentences: '145 kg', '+16 kg', 'Bodyweight'. */
export const formatLoadWithUnit = (kg: number, equipment: Equipment): string =>
  [formatLoad(kg, equipment), formatLoadUnit(kg, equipment)].filter(Boolean).join(' ');

/** '113.5 × 9', '+16 × 3', 'Bodyweight × 12'. */
export const formatSet = (
  set: Pick<LoggedSet, 'weightKg' | 'reps'>,
  equipment: Equipment,
): string => `${formatLoad(set.weightKg, equipment)} × ${set.reps}`;

/** '2026-11-29' → '29 Nov'. */
export const formatDay = (day: string): string => {
  const [, month, date] = day.split('-').map(Number);
  return `${date} ${strings.common.months[month - 1]}`;
};

/** '2026-12' → 'December 2026' (History's month headers). */
export const formatMonth = (month: string): string => {
  const [year, monthNumber] = month.split('-').map(Number);
  return `${strings.common.monthNames[monthNumber - 1]} ${year}`;
};

/** 'Tested 12 Nov' / 'Estimated 29 Nov'. */
export const formatOneRepMaxSource = (oneRepMax: OneRepMax & { date: string }): string =>
  oneRepMax.source === 'tested'
    ? strings.common.tested(formatDay(oneRepMax.date))
    : strings.common.estimated(formatDay(oneRepMax.date));
