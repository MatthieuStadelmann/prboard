// Rules: docs/requirements.md, section 5 (the AMRAP sheet).
import type { Database } from '@/db/database';
import { getLift } from '@/db/liftsRepository';
import { dismissAmrapWarningOnLog } from '@/db/logsRepository';
import { addOneRepMax, getCurrentOneRepMax, OneRepMaxEntry } from '@/db/oneRepMaxesRepository';
import { getLatestAmrap } from '@/db/setsRepository';
import { AmrapOffer, buildAmrapOffer } from '@/domain/amrap';
import type { Log } from '@/domain/logs';

/**
 * The AMRAP sheet for a log just saved: when its AMRAP is the lift's latest, wasn't
 * dismissed, and warns against the current 1RM. `null` otherwise: a backdated log or an
 * older AMRAP edited isn't the latest; a lift with no 1RM gets the first-1RM offer
 * instead.
 */
export const findAmrapOffer = async (
  db: Database,
  log: Pick<Log, 'id' | 'liftId'>,
): Promise<AmrapOffer | null> => {
  const amrap = await getLatestAmrap(db, log.liftId);
  if (!amrap || amrap.logId !== log.id || amrap.amrapWarningDismissedAt !== null) return null;
  const lift = await getLift(db, log.liftId);
  if (!lift) throw new Error(`Unknown lift: ${log.liftId}`);
  const oneRepMax = await getCurrentOneRepMax(db, log.liftId);
  if (!oneRepMax) return null;
  return buildAmrapOffer(
    { weightKg: amrap.weightKg, reps: amrap.reps },
    oneRepMax.kg,
    lift.equipment,
  );
};

/**
 * The AMRAP sheet's Save: the estimate as the new 1RM, estimated, dated the AMRAP's day
 * and linked to its log, so deleting the log brings the previous 1RM back.
 */
export const saveAmrapEstimate = (
  db: Database,
  log: Pick<Log, 'id' | 'liftId' | 'date'>,
  kg: number,
): Promise<OneRepMaxEntry> =>
  addOneRepMax(
    db,
    { kg, source: 'estimated', liftId: log.liftId, date: log.date, logId: log.id },
    new Date().toISOString(),
  );

/**
 * Closing the AMRAP sheet without saving: stored on the AMRAP's log, so the sheet comes
 * once per AMRAP, editing that log keeps it quiet, and the next AMRAP that warns asks again.
 */
export const dismissAmrapWarning = (db: Database, logId: string): Promise<void> =>
  dismissAmrapWarningOnLog(db, logId, new Date().toISOString());
