// Rules: docs/requirements.md, section 5 (the AMRAP warning).
import type { Database } from '@/db/database';
import { getLift } from '@/db/liftsRepository';
import { dismissAmrapWarningOnLog } from '@/db/logsRepository';
import { getCurrentOneRepMax } from '@/db/oneRepMaxesRepository';
import { getLatestAmrap } from '@/db/setsRepository';
import { warnsOneRepMaxTooLow } from '@/domain/amrap';
import type { LoggedSet } from '@/domain/logs';

/** Lift detail's "Your AMRAP 120 × 8 says your 1RM may be too low." */
export type AmrapWarning = {
  /** The log the AMRAP is in: dismissing is stored there. */
  logId: string;
  /** The AMRAP as logged: 120 × 10 stays 10 here, Change fills it as 8. */
  set: Pick<LoggedSet, 'weightKg' | 'reps'>;
};

/**
 * The warning for the lift's latest AMRAP, checked against today's 1RM; `null` when
 * there's none, it doesn't warn, it was dismissed, or the lift has no 1RM.
 */
export const getAmrapWarning = async (
  db: Database,
  liftId: string,
): Promise<AmrapWarning | null> => {
  const amrap = await getLatestAmrap(db, liftId);
  if (!amrap || amrap.amrapWarningDismissedAt !== null) return null;
  const lift = await getLift(db, liftId);
  if (!lift) throw new Error(`Unknown lift: ${liftId}`);
  const oneRepMax = await getCurrentOneRepMax(db, liftId);
  if (!oneRepMax) return null;
  const set = { weightKg: amrap.weightKg, reps: amrap.reps };
  return warnsOneRepMaxTooLow(set, oneRepMax.kg, lift.equipment)
    ? { logId: amrap.logId, set }
    : null;
};

/**
 * The warning's ×: stored on the AMRAP's log, so editing that log keeps it dismissed
 * and the next AMRAP that warns brings it back.
 */
export const dismissAmrapWarning = (db: Database, logId: string): Promise<void> =>
  dismissAmrapWarningOnLog(db, logId, new Date().toISOString());
