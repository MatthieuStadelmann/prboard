import type { Database } from './database';

/**
 * Local dev only (the "Back to onboarding" link): deletes every row, so the app starts
 * over at onboarding. A hard delete on purpose, not the soft deletes of the app's own
 * flows: nothing should sync from a wiped dev database. Children before parents, so the
 * foreign keys hold.
 */
export const eraseAllData = async (db: Database): Promise<void> => {
  await db.withTransactionAsync(async () => {
    await db.execAsync(
      'DELETE FROM sets; DELETE FROM oneRepMaxes; DELETE FROM logs; DELETE FROM lifts;',
    );
  });
};
