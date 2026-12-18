// The sets table: SQL only. The rules that use it live in src/services.
import { randomUUID } from 'expo-crypto';
import type { LoggedSet } from '@/domain/logs';
import type { Database } from './database';
import { NEWEST_LOG_FIRST } from './logsRepository';

/** A set row as SQLite returns it: no boolean type, so `isAmrap` is 0 or 1. */
type StoredRow<T extends { isAmrap: boolean }> = Omit<T, 'isAmrap'> & { isAmrap: number };

const readAmrapFlag = <T extends { isAmrap: boolean }>(row: StoredRow<T>): T =>
  ({ ...row, isAmrap: row.isAmrap === 1 }) as T;

/** Saves a log's sets in order: `position` 1, 2, 3… */
export const insertSets = async (
  db: Database,
  logId: string,
  sets: LoggedSet[],
  now: string,
): Promise<void> => {
  for (const [index, set] of sets.entries()) {
    await db.runAsync(
      `INSERT INTO sets (id, logId, position, weightKg, reps, isAmrap, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), logId, index + 1, set.weightKg, set.reps, set.isAmrap ? 1 : 0, now, now],
    );
  }
};

/** A log's sets in order; deleted ones left out. */
export const getSets = async (db: Database, logId: string): Promise<LoggedSet[]> => {
  const rows = await db.getAllAsync<StoredRow<LoggedSet>>(
    `SELECT weightKg, reps, isAmrap FROM sets
     WHERE logId = ? AND deletedAt IS NULL ORDER BY position`,
    [logId],
  );
  return rows.map(readAmrapFlag);
};

export const softDeleteSets = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync(
    'UPDATE sets SET deletedAt = ?, updatedAt = ? WHERE logId = ? AND deletedAt IS NULL',
    [now, now, logId],
  );
};

/** A logged set with its log's date and save time. */
export type DatedSet<Reps extends number = number> = {
  logId: string;
  weightKg: number;
  reps: Reps;
  isAmrap: boolean;
  date: string;
  createdAt: string;
};

/**
 * A lift's logged sets at the given rep counts (`[1]` for singles), deleted logs left
 * out, typed with those counts. Reads the logs table too: a set only knows its log, and
 * the lift and date live there.
 */
export const listLoggedSetsAt = async <Reps extends number>(
  db: Database,
  liftId: string,
  repCounts: readonly Reps[],
): Promise<DatedSet<Reps>[]> => {
  const rows = await db.getAllAsync<StoredRow<DatedSet<Reps>>>(
    `SELECT sets.logId, sets.weightKg, sets.reps, sets.isAmrap, logs.date, logs.createdAt
     FROM sets JOIN logs ON logs.id = sets.logId
     WHERE logs.liftId = ? AND sets.reps IN (${repCounts.map(() => '?').join(', ')})
       AND sets.deletedAt IS NULL AND logs.deletedAt IS NULL`,
    [liftId, ...repCounts],
  );
  return rows.map(readAmrapFlag);
};

/** A lift's latest AMRAP set, with when its log's warning was dismissed. */
export type LatestAmrap = {
  logId: string;
  weightKg: number;
  reps: number;
  /** ISO, `null` while the warning wasn't dismissed. */
  amrapWarningDismissedAt: string | null;
};

/**
 * The AMRAP set of the lift's latest log that has one, in the Sessions order
 * (by date, then saved last); `null` when the lift has none. Deleted ones left out.
 */
export const getLatestAmrap = (db: Database, liftId: string): Promise<LatestAmrap | null> =>
  db.getFirstAsync<LatestAmrap>(
    `SELECT sets.logId, sets.weightKg, sets.reps, logs.amrapWarningDismissedAt
     FROM sets JOIN logs ON logs.id = sets.logId
     WHERE logs.liftId = ? AND sets.isAmrap = 1
       AND sets.deletedAt IS NULL AND logs.deletedAt IS NULL
     ORDER BY ${NEWEST_LOG_FIRST}, sets.position DESC
     LIMIT 1`,
    [liftId],
  );

/** Hard-deletes every row, for the dev reset only (see `eraseAllData`). */
export const deleteAllSets = async (db: Database): Promise<void> => {
  await db.runAsync('DELETE FROM sets', []);
};
