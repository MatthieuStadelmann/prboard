// The lifts table: SQL only. The rules that use it live in src/services.
import { randomUUID } from 'expo-crypto';
import { LiftKey, LiftKind, LIFTS } from '@/domain/lifts';
import { BarKg } from '@/domain/plates';
import type { Database } from './database';

export type Lift = LiftKind & {
  id: string;
  key: LiftKey;
  /** Off the Lifts list, waiting in Add lift. Its logs and 1RMs stay. */
  isHidden: boolean;
  /** The bar the user picked on the lift detail; `null` = never toggled (the default applies). */
  chosenBarKg: BarKg | null;
};

type LiftRow = {
  id: string;
  key: LiftKey;
  isHidden: number;
  chosenBarKg: BarKg | null;
};

const SELECT_LIFTS = 'SELECT id, key, isHidden, chosenBarKg FROM lifts';

/** A row as SQLite returns it → a `Lift`: `isHidden` 0 / 1 → boolean, the rest from `LIFTS`. */
const toLift = (row: LiftRow): Lift => {
  const lift = LIFTS.find((candidate) => candidate.key === row.key);
  if (!lift) throw new Error(`Unknown lift key: ${row.key}`);
  const { equipment, group } = lift;
  return { ...row, equipment, group, isHidden: row.isHidden === 1 };
};

/** Saves one lift row. Which lifts and which are hidden is the lift service's call. */
export const insertLift = async (
  db: Database,
  lift: { key: LiftKey; isHidden: boolean },
  now: string,
): Promise<string> => {
  const id = randomUUID();
  await db.runAsync(
    'INSERT INTO lifts (id, key, isHidden, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
    [id, lift.key, lift.isHidden ? 1 : 0, now, now],
  );
  return id;
};

/** Every lift, hidden ones included, in the fixed order of `LIFTS`. */
export const listLifts = async (db: Database): Promise<Lift[]> => {
  const rows = await db.getAllAsync<LiftRow>(`${SELECT_LIFTS} WHERE deletedAt IS NULL`, []);
  return LIFTS.flatMap((lift) => {
    const row = rows.find((candidate) => candidate.key === lift.key);
    return row ? [toLift(row)] : [];
  });
};

/** One lift, hidden or not, or `null` if there is no such lift. */
export const getLift = async (db: Database, liftId: string): Promise<Lift | null> => {
  const row = await db.getFirstAsync<LiftRow>(
    `${SELECT_LIFTS} WHERE id = ? AND deletedAt IS NULL`,
    [liftId],
  );
  return row ? toLift(row) : null;
};

/** Shows or hides a lift. Only touches `updatedAt` when the value actually changes. */
export const updateLiftHidden = async (
  db: Database,
  liftId: string,
  isHidden: boolean,
  now: string,
): Promise<void> => {
  const hidden = isHidden ? 1 : 0;
  await db.runAsync(
    'UPDATE lifts SET isHidden = ?, updatedAt = ? WHERE id = ? AND isHidden != ? AND deletedAt IS NULL',
    [hidden, now, liftId, hidden],
  );
};

/**
 * Saves the bar toggle on the lift detail.
 *
 * @param barKg - 20 or 15; `null` goes back to the default (requirements section 3).
 */
export const updateChosenBarKg = async (
  db: Database,
  liftId: string,
  barKg: BarKg | null,
  now: string,
): Promise<void> => {
  await db.runAsync('UPDATE lifts SET chosenBarKg = ?, updatedAt = ? WHERE id = ?', [
    barKg,
    now,
    liftId,
  ]);
};

/** Hard-deletes every row, for the dev reset only (see `eraseAllData`). */
export const deleteAllLifts = async (db: Database): Promise<void> => {
  await db.runAsync('DELETE FROM lifts', []);
};
