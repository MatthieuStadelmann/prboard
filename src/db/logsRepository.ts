// The logs table: SQL only. The rules that use it live in src/services.
import type { Log } from '@/domain/logs';
import type { Database } from './database';

/** A log row without its sets, which live in the sets table. */
export type LogDetails = Omit<Log, 'sets'>;

const SELECT_LOGS = 'SELECT id, liftId, date, note, percent FROM logs';

/**
 * Newest log first, the Last sessions order: by date, and on the same date the one saved
 * last first. rowid breaks a tie when two logs are saved in the same millisecond. Every
 * "latest log" query uses it, so the warning and the list agree on which log is latest.
 */
export const NEWEST_LOG_FIRST = 'logs.date DESC, logs.createdAt DESC, logs.rowid DESC';

export const insertLog = async (db: Database, log: LogDetails, now: string): Promise<void> => {
  await db.runAsync(
    `INSERT INTO logs (id, liftId, date, note, percent, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [log.id, log.liftId, log.date, log.note, log.percent, now, now],
  );
};

/** A log row, or `null` if it doesn't exist or was deleted. */
export const getLogDetails = (db: Database, logId: string): Promise<LogDetails | null> =>
  db.getFirstAsync<LogDetails>(`${SELECT_LOGS} WHERE id = ? AND deletedAt IS NULL`, [logId]);

/**
 * A lift's log rows, newest first: by date, and on the same date the one saved last
 * first. No `limit` = all of them.
 */
export const listRecentLogDetails = (
  db: Database,
  liftId: string,
  limit?: number,
): Promise<LogDetails[]> =>
  db.getAllAsync<LogDetails>(
    `${SELECT_LOGS} WHERE liftId = ? AND deletedAt IS NULL
     ORDER BY ${NEWEST_LOG_FIRST} LIMIT ?`,
    // SQLite reads LIMIT -1 as no limit.
    [liftId, limit ?? -1],
  );

/** How many logs a lift has, deleted ones left out. */
export const countLogs = async (db: Database, liftId: string): Promise<number> => {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM logs WHERE liftId = ? AND deletedAt IS NULL',
    [liftId],
  );
  return row?.count ?? 0;
};

export const updateLogDetails = async (
  db: Database,
  logId: string,
  details: Pick<Log, 'date' | 'note' | 'percent'>,
  now: string,
): Promise<void> => {
  await db.runAsync('UPDATE logs SET date = ?, note = ?, percent = ?, updatedAt = ? WHERE id = ?', [
    details.date,
    details.note,
    details.percent,
    now,
    logId,
  ]);
};

/** Stores that the "1RM may be too low" warning for this log's AMRAP was dismissed. */
export const dismissAmrapWarningOnLog = async (
  db: Database,
  logId: string,
  now: string,
): Promise<void> => {
  await db.runAsync('UPDATE logs SET amrapWarningDismissedAt = ?, updatedAt = ? WHERE id = ?', [
    now,
    now,
    logId,
  ]);
};

export const softDeleteLog = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync('UPDATE logs SET deletedAt = ?, updatedAt = ? WHERE id = ?', [now, now, logId]);
};

/** Hard-deletes every row, for the dev reset only (see `eraseAllData`). */
export const deleteAllLogs = async (db: Database): Promise<void> => {
  await db.runAsync('DELETE FROM logs', []);
};
