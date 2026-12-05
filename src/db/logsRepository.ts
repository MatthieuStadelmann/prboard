// The logs table: SQL only. The rules that use it live in src/services.
import type { Log } from '@/domain/logs';
import type { Database } from './database';

/** A log row without its sets, which live in the sets table. */
export type LogDetails = Omit<Log, 'sets'>;

const SELECT_LOGS = 'SELECT id, liftId, date, note, percent FROM logs';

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
    // rowid breaks a tie when two logs are saved in the same millisecond.
    `${SELECT_LOGS} WHERE liftId = ? AND deletedAt IS NULL
     ORDER BY date DESC, createdAt DESC, rowid DESC LIMIT ?`,
    // SQLite reads LIMIT -1 as no limit.
    [liftId, limit ?? -1],
  );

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

export const softDeleteLog = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync('UPDATE logs SET deletedAt = ?, updatedAt = ? WHERE id = ?', [now, now, logId]);
};

/** When a lift was last logged: the log's date, and when that log was saved. */
export type LastLog = {
  liftId: string;
  date: string;
  savedAt: string;
};

/**
 * Each lift's newest log (by date, then the one saved last). Lifts never logged are
 * left out.
 */
export const listLastLogPerLift = (db: Database): Promise<LastLog[]> =>
  db.getAllAsync<LastLog>(
    `SELECT liftId, date, createdAt AS savedAt FROM (
       SELECT liftId, date, createdAt, ROW_NUMBER() OVER (
         PARTITION BY liftId ORDER BY date DESC, createdAt DESC, rowid DESC
       ) AS newest
       FROM logs WHERE deletedAt IS NULL
     ) WHERE newest = 1`,
    [],
  );
