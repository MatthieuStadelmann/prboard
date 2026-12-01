// Rules: docs/requirements.md, sections 3, 6 and 7.
import { randomUUID } from 'expo-crypto';
import { Equipment, LiftKey, LIFTS } from '@/domain/lifts';
import { BarKg } from '@/domain/plates';
import type { Database } from './database';

export type Lift = {
  id: string;
  key: LiftKey;
  equipment: Equipment;
  /** Unticked in onboarding or Edit lifts. Its logs and 1RMs stay. */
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

/** A row as SQLite returns it → a `Lift`: `isHidden` 0 / 1 → boolean, equipment from `LIFTS`. */
const toLift = (row: LiftRow): Lift => {
  const lift = LIFTS.find((candidate) => candidate.key === row.key);
  if (!lift) throw new Error(`Unknown lift key: ${row.key}`);
  return { ...row, equipment: lift.equipment, isHidden: row.isHidden === 1 };
};

const assertAtLeastOneVisible = (visibleKeys: LiftKey[]) => {
  if (visibleKeys.length === 0) throw new Error('At least one lift must stay visible');
};

/**
 * Saves the six lifts at the end of onboarding: the ticked ones visible, the others
 * hidden, so Edit lifts only has to flip `isHidden`.
 *
 * @param visibleKeys - The lifts ticked on Pick lifts, at least one.
 * @throws If `visibleKeys` is empty, or if the lifts were already created.
 */
export const createLifts = async (db: Database, visibleKeys: LiftKey[]): Promise<void> => {
  assertAtLeastOneVisible(visibleKeys);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const lift of LIFTS) {
      await db.runAsync(
        'INSERT INTO lifts (id, key, isHidden, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
        [randomUUID(), lift.key, visibleKeys.includes(lift.key) ? 0 : 1, now, now],
      );
    }
  });
};

/**
 * Every lift, hidden ones included, in the fixed order of `LIFTS`. Ordering by the
 * last log comes with the logs.
 */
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

/**
 * Saves Edit lifts: the ticked lifts become visible, the others hidden. Only lifts
 * that actually change get a new `updatedAt`.
 *
 * @param visibleKeys - The lifts ticked on Edit lifts, at least one.
 * @throws If `visibleKeys` is empty.
 */
export const updateLiftVisibility = async (db: Database, visibleKeys: LiftKey[]): Promise<void> => {
  assertAtLeastOneVisible(visibleKeys);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const lift of LIFTS) {
      const isHidden = visibleKeys.includes(lift.key) ? 0 : 1;
      await db.runAsync(
        'UPDATE lifts SET isHidden = ?, updatedAt = ? WHERE key = ? AND isHidden != ? AND deletedAt IS NULL',
        [isHidden, now, lift.key, isHidden],
      );
    }
  });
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
): Promise<void> => {
  await db.runAsync('UPDATE lifts SET chosenBarKg = ?, updatedAt = ? WHERE id = ?', [
    barKg,
    new Date().toISOString(),
    liftId,
  ]);
};
