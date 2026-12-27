// How numbers and dates are written on screen. Words come from strings.ts.
import type { WeightAndReps } from '@/domain/logs';
import type { OneRepMax } from '@/domain/oneRepMax';
import { strings } from '@/strings';

/** 113.5 → '113.5', 140 → '140' (no trailing '.0'). */
export const formatKg = (kg: number): string => String(kg);

/**
 * A load with its unit: '145 kg', the weight on the belt for pull-ups ('16 kg', '0 kg',
 * no "+": section 1).
 */
export const formatLoadWithUnit = (kg: number): string => `${formatKg(kg)} ${strings.common.kg}`;

/** '113.5 × 9', '0 × 12' (a pull-up without a belt). */
export const formatSet = (set: WeightAndReps): string => `${formatKg(set.weightKg)} × ${set.reps}`;

/** '2026-11-29' → '29 Nov'. */
/** '2026-11-27' → '27'. */
export const formatDayOfMonth = (day: string): string => String(Number(day.split('-')[2]));

/** '2026-11-27' → 'Nov'. */
const formatShortMonth = (day: string): string =>
  strings.common.months[Number(day.split('-')[1]) - 1];

export const formatDay = (day: string): string =>
  `${formatDayOfMonth(day)} ${formatShortMonth(day)}`;

/**
 * A day that has passed, with its year only when it isn't today's: '2026-12-17' → '17 Dec',
 * '2025-11-12' → '12 Nov 2025' (the Lifts list's "Last 17 Dec", section 7).
 */
export const formatPastDay = (day: string, today: string): string =>
  day.slice(0, 4) === today.slice(0, 4) ? formatDay(day) : `${formatDay(day)} ${day.slice(0, 4)}`;

/** '2026-12' → 'December 2026' (the Sessions tab's month headers). */
export const formatMonth = (month: string): string => {
  const [year, monthNumber] = month.split('-').map(Number);
  return `${strings.common.monthNames[monthNumber - 1]} ${year}`;
};

/** 'Tested 12 Nov' / 'Estimated 29 Nov'. */
export const formatOneRepMaxSource = (oneRepMax: OneRepMax & { date: string }): string =>
  oneRepMax.source === 'tested'
    ? strings.common.tested(formatDay(oneRepMax.date))
    : strings.common.estimated(formatDay(oneRepMax.date));
