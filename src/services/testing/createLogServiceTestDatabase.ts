import type { Database } from '@/db/database';
import { createLifts, listLifts } from '@/db/liftsRepository';
import { addOneRepMax, getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import { createTestDatabase } from '@/db/testing/createTestDatabase';
import { Log, LoggedSet } from '@/domain/logs';
import { acceptPrOffer, saveNewLog } from '../logService';

/** `sets([145, 1], [140, 3])` → a log's sets. */
export const sets = (...pairs: [number, number][]): LoggedSet[] =>
  pairs.map(([weightKg, reps]) => ({ weightKg, reps }));

/**
 * The starting point of the log service tests: Back Squat with 140 tested (typed in
 * onboarding on 12 Oct), and Strict Pull-Up with no 1RM.
 */
export const createLogServiceTestDatabase = async () => {
  const db = await createTestDatabase();
  await createLifts(db, ['backSquat', 'strictPullUp']);
  const lifts = await listLifts(db);
  const backSquatId = lifts.find((lift) => lift.key === 'backSquat')!.id;
  const pullUpId = lifts.find((lift) => lift.key === 'strictPullUp')!.id;
  await addOneRepMax(db, {
    liftId: backSquatId,
    kg: 140,
    source: 'tested',
    date: '2026-10-12',
    logId: null,
  });
  return { db, backSquatId, pullUpId };
};

/** Saves a log and says yes to its PR sheet. Throws if there was no sheet. */
export const saveLogAndAcceptPr = async (db: Database, input: Omit<Log, 'id'>): Promise<Log> => {
  const { log, prOffer } = await saveNewLog(db, input);
  if (!prOffer) throw new Error('Expected a PR offer');
  await acceptPrOffer(db, log, prOffer);
  return log;
};

/** The current 1RM in kg, or `null` for none. */
export const currentKg = async (db: Database, liftId: string): Promise<number | null> =>
  (await getCurrentOneRepMax(db, liftId))?.kg ?? null;
