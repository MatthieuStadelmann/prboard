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
      `INSERT INTO sets (id, logId, position, weightKg, reps, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [randomUUID(), logId, index + 1, set.weightKg, set.reps, now, now],
    );
  }
};

/** A log's sets in order; deleted ones left out. */
export const getSets = (db: Database, logId: string): Promise<LoggedSet[]> =>
  db.getAllAsync<LoggedSet>(
    'SELECT weightKg, reps FROM sets WHERE logId = ? AND deletedAt IS NULL ORDER BY position',
    [logId],
  );

export const softDeleteSets = async (db: Database, logId: string, now: string): Promise<void> => {
  await db.runAsync(
    'UPDATE sets SET deletedAt = ?, updatedAt = ? WHERE logId = ? AND deletedAt IS NULL',
    [now, now, logId],
  );
};

/** A logged single (1-rep set) with its log's date and save time. */
export type LoggedSingle = { logId: string; weightKg: number; date: string; createdAt: string };

/**
 * A lift's logged singles, deleted logs left out. Reads the logs table too: a set only
 * knows its log, and the lift and date live there.
 */
export const listLoggedSingles = (db: Database, liftId: string): Promise<LoggedSingle[]> =>
  db.getAllAsync<LoggedSingle>(
    `SELECT sets.logId, sets.weightKg, logs.date, logs.createdAt
     FROM sets JOIN logs ON logs.id = sets.logId
     WHERE logs.liftId = ? AND sets.reps = 1
       AND sets.deletedAt IS NULL AND logs.deletedAt IS NULL`,
    [liftId],
  );
