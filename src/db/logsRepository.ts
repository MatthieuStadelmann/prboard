// The logs table: SQL only. The rules that use it live in src/services.
import type { Log } from '@/domain/logs';
import type { Database } from './database';

/** A log row without its sets, which live in the sets table. */
export type LogDetails = Omit<Log, 'sets'>;

const SELECT_LOGS = 'SELECT id, liftId, date, note FROM logs';

export const insertLog = async (db: Database, log: LogDetails, now: string): Promise<void> => {
  await db.runAsync(
    'INSERT INTO logs (id, liftId, date, note, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    [log.id, log.liftId, log.date, log.note, now, now],
  );
};

/** A log row, or `null` if it doesn't exist or was deleted. */
export const getLogDetails = (db: Database, logId: string): Promise<LogDetails | null> =>
  db.getFirstAsync<LogDetails>(`${SELECT_LOGS} WHERE id = ? AND deletedAt IS NULL`, [logId]);

/** A lift's newest log rows: by date, and on the same date the one saved last first. */
export const listRecentLogDetails = (
  db: Database,
  liftId: string,
  limit: number,
): Promise<LogDetails[]> =>
  db.getAllAsync<LogDetails>(
    // rowid breaks a tie when two logs are saved in the same millisecond.
    `${SELECT_LOGS} WHERE liftId = ? AND deletedAt IS NULL
     ORDER BY date DESC, createdAt DESC, rowid DESC LIMIT ?`,
    [liftId, limit],
  );

export const updateLogDetails = async (
  db: Database,
  logId: string,
  details: Pick<Log, 'date' | 'note'>,
  now: string,
): Promise<void> => {
  await db.runAsync('UPDATE logs SET date = ?, note = ?, updatedAt = ? WHERE id = ?', [
    details.date,
    details.note,
    now,
    logId,
  ]);
};

export const softDeleteLog = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync('UPDATE logs SET deletedAt = ?, updatedAt = ? WHERE id = ?', [now, now, logId]);
};
