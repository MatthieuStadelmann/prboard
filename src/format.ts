// How numbers and dates are written on screen. Words come from strings.ts.
import { isBodyweightOnly, type Equipment } from '@/domain/lifts';
import type { WeightAndReps } from '@/domain/logs';
import type { OneRepMax } from '@/domain/oneRepMax';
import { strings } from '@/strings';

/** 113.5 → '113.5', 140 → '140' (no trailing '.0'). */
export const formatKg = (kg: number): string => String(kg);

/**
 * A load as the lift counts it: the total on a barbell ('113.5'), the weight on the
 * belt for pull-ups ('16', no "+": section 1), 'Bodyweight' for 0.
 */
export const formatLoad = (kg: number, equipment: Equipment): string =>
  isBodyweightOnly(kg, equipment) ? strings.common.bodyweight : formatKg(kg);

/** The unit after a load: 'kg', or nothing after the word 'Bodyweight' (a pull-up's +0). */
export const formatLoadUnit = (kg: number, equipment: Equipment): string =>
  isBodyweightOnly(kg, equipment) ? '' : strings.common.kg;

/** A load with its unit, for sentences: '145 kg', '16 kg', 'Bodyweight'. */
export const formatLoadWithUnit = (kg: number, equipment: Equipment): string =>
  [formatLoad(kg, equipment), formatLoadUnit(kg, equipment)].filter(Boolean).join(' ');

/** '113.5 × 9', '16 × 3', 'Bodyweight × 12'. */
export const formatSet = (set: WeightAndReps, equipment: Equipment): string =>
  `${formatLoad(set.weightKg, equipment)} × ${set.reps}`;

/** '2026-11-29' → '29 Nov'. */
/** '2026-11-27' → '27'. */
export const formatDayOfMonth = (day: string): string => String(Number(day.split('-')[2]));

/** '2026-11-27' → 'Nov'. */
export const formatShortMonth = (day: string): string =>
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
