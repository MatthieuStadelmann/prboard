// The oneRepMaxes table: SQL only. The rules that use it live in src/services.
import { randomUUID } from 'expo-crypto';
import { OneRepMax } from '@/domain/oneRepMax';
import type { Database } from './database';

/** One row of a lift's 1RM history. */
export type OneRepMaxEntry = OneRepMax & {
  id: string;
  liftId: string;
  /** The day it was lifted (the log's date) or typed in: '2026-11-29'. */
  date: string;
  /** The log that set it; `null` = typed in (onboarding, lift screen). */
  logId: string | null;
};

const SELECT_ONE_REP_MAXES = 'SELECT id, liftId, kg, source, date, logId FROM oneRepMaxes';

/**
 * A lift's current 1RM: the **last row saved**, not the latest date, so a backdated
 * PR is still current (requirements section 2). `null` if the lift has none.
 */
export const getCurrentOneRepMax = (db: Database, liftId: string): Promise<OneRepMaxEntry | null> =>
  db.getFirstAsync<OneRepMaxEntry>(
    // rowid breaks a tie when two rows are saved in the same millisecond.
    `${SELECT_ONE_REP_MAXES} WHERE liftId = ? AND deletedAt IS NULL
     ORDER BY createdAt DESC, rowid DESC LIMIT 1`,
    [liftId],
  );

/**
 * Adds a row to a lift's 1RM history: it becomes the current 1RM. A new 1RM never
 * overwrites the old one, so deleting it brings the previous one back.
 */
export const addOneRepMax = async (
  db: Database,
  entry: Omit<OneRepMaxEntry, 'id'>,
  now: string,
): Promise<OneRepMaxEntry> => {
  const id = randomUUID();
  await db.runAsync(
    `INSERT INTO oneRepMaxes (id, liftId, kg, source, date, logId, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, entry.liftId, entry.kg, entry.source, entry.date, entry.logId, now, now],
  );
  return { id, ...entry };
};

/** The 1RM a log set, if it still exists. */
export const findOneRepMaxSetByLog = (
  db: Database,
  logId: string,
): Promise<OneRepMaxEntry | null> =>
  db.getFirstAsync<OneRepMaxEntry>(
    `${SELECT_ONE_REP_MAXES} WHERE logId = ? AND deletedAt IS NULL`,
    [logId],
  );

/**
 * What the current 1RM would be without `entry`: the row saved before it. For the
 * delete confirmation ("Deleting it brings back 140"). `null` = no 1RM left.
 */
export const getCurrentOneRepMaxWithout = (
  db: Database,
  entry: OneRepMaxEntry,
): Promise<OneRepMaxEntry | null> =>
  db.getFirstAsync<OneRepMaxEntry>(
    `${SELECT_ONE_REP_MAXES} WHERE liftId = ? AND id != ? AND deletedAt IS NULL
     ORDER BY createdAt DESC, rowid DESC LIMIT 1`,
    [entry.liftId, entry.id],
  );

/** The 1RM the lift had when `entry` was saved. `null` = none, or all deleted since. */
export const getOneRepMaxBefore = (
  db: Database,
  entry: OneRepMaxEntry,
): Promise<OneRepMaxEntry | null> =>
  db.getFirstAsync<OneRepMaxEntry>(
    `${SELECT_ONE_REP_MAXES} WHERE liftId = ? AND deletedAt IS NULL
     AND rowid < (SELECT rowid FROM oneRepMaxes WHERE id = ?)
     ORDER BY createdAt DESC, rowid DESC LIMIT 1`,
    [entry.liftId, entry.id],
  );

/** Removes the 1RM a log set (soft delete): the previous row becomes current again. */
export const softDeleteOneRepMaxSetByLog = async (
  db: Database,
  logId: string,
  now: string,
): Promise<void> => {
  await db.runAsync(
    'UPDATE oneRepMaxes SET deletedAt = ?, updatedAt = ? WHERE logId = ? AND deletedAt IS NULL',
    [now, now, logId],
  );
};

/** Moves the 1RM a log set to the log's new date, after an edit that keeps it. */
export const updateOneRepMaxDateForLog = async (
  db: Database,
  logId: string,
  date: string,
  now: string,
): Promise<void> => {
  await db.runAsync(
    `UPDATE oneRepMaxes SET date = ?, updatedAt = ?
     WHERE logId = ? AND date != ? AND deletedAt IS NULL`,
    [date, now, logId, date],
  );
};

/**
 * A lift's latest typed 1RM (onboarding, Change on lift detail), tested or estimated:
 * a new typed number replaces the earlier ones (requirements section 6). `null` = none.
 */
export const getLatestTypedOneRepMax = (
  db: Database,
  liftId: string,
): Promise<(OneRepMax & { date: string; createdAt: string }) | null> =>
  db.getFirstAsync(
    // rowid breaks a tie when two rows are saved in the same millisecond.
    `SELECT kg, source, date, createdAt FROM oneRepMaxes
     WHERE liftId = ? AND logId IS NULL AND deletedAt IS NULL
     ORDER BY createdAt DESC, rowid DESC LIMIT 1`,
    [liftId],
  );

/** Hard-deletes every row, for the dev reset only (see `eraseAllData`). */
export const deleteAllOneRepMaxes = async (db: Database): Promise<void> => {
  await db.runAsync('DELETE FROM oneRepMaxes', []);
};
