/** The logs of one calendar month: `month` is '2026-12'. */
export type MonthOfLogs<T> = { month: string; logs: T[] };

/**
 * Splits a lift's logs, already newest first, under their month (the Sessions tab's headers,
 * section 7). Order is kept; a month without logs never appears.
 */
export const groupLogsByMonth = <T extends { date: string }>(logs: T[]): MonthOfLogs<T>[] => {
  const months: MonthOfLogs<T>[] = [];
  for (const log of logs) {
    const month = log.date.slice(0, 7);
    const last = months.at(-1);
    if (last?.month === month) last.logs.push(log);
    else months.push({ month, logs: [log] });
  }
  return months;
};
