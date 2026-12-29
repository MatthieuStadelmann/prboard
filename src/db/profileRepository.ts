// The profile table: SQL only. The rules that use it live in src/services.
import { randomUUID } from 'expo-crypto';
import type { Theme } from '@/domain/theme';
import type { Database } from './database';

/** What the lifter weighs, or `null` if they never said. */
export const getBodyweightKg = async (db: Database): Promise<number | null> => {
  const row = await db.getFirstAsync<{ bodyweightKg: number | null }>(
    'SELECT bodyweightKg FROM profile WHERE deletedAt IS NULL',
    [],
  );
  return row?.bodyweightKg ?? null;
};

/** Saves the bodyweight over the previous one: one statement, so two quick saves can't clash. */
export const upsertBodyweightKg = async (
  db: Database,
  kg: number | null,
  now: string,
): Promise<void> => {
  await db.runAsync(
    `INSERT INTO profile (id, bodyweightKg, createdAt, updatedAt) VALUES (?, ?, ?, ?)
     ON CONFLICT (isOnlyRow) DO UPDATE
     SET bodyweightKg = excluded.bodyweightKg, updatedAt = excluded.updatedAt
     WHERE bodyweightKg IS NOT excluded.bodyweightKg`,
    [randomUUID(), kg, now, now],
  );
};

/** The theme picked, or `auto` if none was. */
export const getTheme = async (db: Database): Promise<Theme> => {
  const row = await db.getFirstAsync<{ theme: Theme }>(
    'SELECT theme FROM profile WHERE deletedAt IS NULL',
    [],
  );
  return row?.theme ?? 'auto';
};

export const upsertTheme = async (db: Database, theme: Theme, now: string): Promise<void> => {
  await db.runAsync(
    `INSERT INTO profile (id, theme, createdAt, updatedAt) VALUES (?, ?, ?, ?)
     ON CONFLICT (isOnlyRow) DO UPDATE
     SET theme = excluded.theme, updatedAt = excluded.updatedAt
     WHERE theme IS NOT excluded.theme`,
    [randomUUID(), theme, now, now],
  );
};

/** Hard-deletes the row, for the dev reset only (see `eraseAllData`). */
export const deleteProfile = async (db: Database): Promise<void> => {
  await db.runAsync('DELETE FROM profile', []);
};
