// The app's data as a whole, across every table. Screens reach it through here, never
// through the repositories.
import type { Database } from '@/db/database';
import { deleteAllLifts } from '@/db/liftsRepository';
import { deleteAllLogs } from '@/db/logsRepository';
import { deleteAllOneRepMaxes } from '@/db/oneRepMaxesRepository';
import { deleteProfile } from '@/db/profileRepository';
import { deleteAllSets } from '@/db/setsRepository';

/**
 * Local dev only (the "Back to onboarding" link): deletes every row, so the app starts
 * over at onboarding. A hard delete on purpose, not the soft deletes of the app's own
 * flows: nothing should sync from a wiped dev database. Children before parents, so the
 * foreign keys hold.
 */
export const eraseAllData = async (db: Database): Promise<void> => {
  await db.withTransactionAsync(async () => {
    await deleteAllSets(db);
    await deleteAllOneRepMaxes(db);
    await deleteAllLogs(db);
    await deleteAllLifts(db);
    await deleteProfile(db);
  });
};
