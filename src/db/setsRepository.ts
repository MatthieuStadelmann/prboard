// The sets table: SQL only. The rules that use it live in src/services.
import { randomUUID } from 'expo-crypto';
import type { LoggedSet } from '@/domain/logs';
import type { Database } from './database';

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
  // SQLite has no boolean: isAmrap comes back as 0 or 1.
  const rows = await db.getAllAsync<Omit<LoggedSet, 'isAmrap'> & { isAmrap: number }>(
    `SELECT weightKg, reps, isAmrap FROM sets
     WHERE logId = ? AND deletedAt IS NULL ORDER BY position`,
    [logId],
  );
  return rows.map((row) => ({ ...row, isAmrap: row.isAmrap === 1 }));
};

export const softDeleteSets = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync(
    'UPDATE sets SET deletedAt = ?, updatedAt = ? WHERE logId = ? AND deletedAt IS NULL',
    [now, now, logId],
  );
};

/** A logged set with its log's date and save time. */
export type DatedSet = {
  logId: string;
  weightKg: number;
  reps: number;
  date: string;
  createdAt: string;
};

/**
 * A lift's logged sets at the given rep counts (`[1]` for singles), deleted logs left
 * out. Reads the logs table too: a set only knows its log, and the lift and date live
 * there.
 */
export const listLoggedSetsAt = (
  db: Database,
  liftId: string,
  repCounts: readonly number[],
): Promise<DatedSet[]> =>
  db.getAllAsync<DatedSet>(
    `SELECT sets.logId, sets.weightKg, sets.reps, logs.date, logs.createdAt
     FROM sets JOIN logs ON logs.id = sets.logId
     WHERE logs.liftId = ? AND sets.reps IN (${repCounts.map(() => '?').join(', ')})
       AND sets.deletedAt IS NULL AND logs.deletedAt IS NULL`,
    [liftId, ...repCounts],
  );
