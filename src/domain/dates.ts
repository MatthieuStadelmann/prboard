// Rules: docs/requirements.md, sections 4 and 8 (a log's date is a calendar day).

/**
 * A date as the calendar day the phone shows, '2026-11-29'. Local time, so a log at
 * 00:30 is the new day (section 4: no time-of-day magic).
 */
export const toCalendarDay = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** '2026-11-29' → a `Date` at local midnight of that day (for the date picker). */
export const fromCalendarDay = (day: string): Date => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

/**
 * Whole calendar days from one day to another: '2026-12-01' → '2026-12-15' is 14.
 * Counted on the calendar, so a daylight-saving change can't make it 13.
 */
export const countDaysBetween = (from: string, to: string): number => {
  const toUtc = (day: string) => {
    const [year, month, date] = day.split('-').map(Number);
    return Date.UTC(year, month - 1, date);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
};
