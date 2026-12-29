// Rules: docs/requirements.md, sections 2, 7 and 8.
import type { Database } from '@/db/database';
import {
  getShowsOlympicLifts,
  upsertBodyweightKg,
  upsertShowsOlympicLifts,
} from '@/db/profileRepository';

/**
 * The lifter's bodyweight, from Set 1RM, a first pull-up log or the lift settings. Only the
 * next estimates and the % table use it: saved 1RMs never change.
 *
 * @param kg - `null` = not known again (the settings sheet, a first weight typed then refused).
 */
export const saveBodyweight = (db: Database, kg: number | null): Promise<void> =>
  upsertBodyweightKg(db, kg, new Date().toISOString());

/** "Olympic lifts: Yes | No" in the app settings: Yes until the user says No (section 7). */
export const readShowsOlympicLifts = async (db: Database): Promise<boolean> =>
  (await getShowsOlympicLifts(db)) ?? true;

/**
 * @param isShown - `false` takes the Olympic lifts off the Lifts list and out of Add lift.
 *   Their rows don't change, so `true` brings back the same lifts, 1RMs and sessions.
 */
export const saveShowsOlympicLifts = (db: Database, isShown: boolean): Promise<void> =>
  upsertShowsOlympicLifts(db, isShown, new Date().toISOString());
