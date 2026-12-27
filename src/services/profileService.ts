// Rules: docs/requirements.md, sections 2 and 8.
import type { Database } from '@/db/database';
import { upsertBodyweightKg } from '@/db/profileRepository';

/**
 * The lifter's bodyweight, from Set 1RM, a first pull-up log or the lift settings. Only the
 * next estimates and the % table use it: saved 1RMs never change.
 *
 * @param kg - `null` = not known again (the settings sheet, a first weight typed then refused).
 */
export const saveBodyweight = (db: Database, kg: number | null): Promise<void> =>
  upsertBodyweightKg(db, kg, new Date().toISOString());
