// Rules: docs/requirements.md, section 5.
import type { Database } from '@/db/database';
import {
  addOneRepMax,
  OneRepMaxEntry,
  softDeleteOneRepMaxSetByLog,
} from '@/db/oneRepMaxesRepository';
import type { Log } from '@/domain/logs';
import type { OneRepMax } from '@/domain/oneRepMax';

/**
 * A sheet's "yes": the 1RM dated and linked to its log, so deleting the log brings the
 * previous one back. It replaces the 1RM the log had set before an edit (145, then
 * 150 × 1 added): a log sets one 1RM.
 */
export const saveOneRepMaxFromLog = async (
  db: Database,
  log: Pick<Log, 'id' | 'liftId' | 'date'>,
  oneRepMax: OneRepMax,
): Promise<void> => {
  const now = new Date().toISOString();
  const entry: Omit<OneRepMaxEntry, 'id'> = {
    ...oneRepMax,
    liftId: log.liftId,
    date: log.date,
    logId: log.id,
  };
  await db.withTransactionAsync(async () => {
    await softDeleteOneRepMaxSetByLog(db, log.id, now);
    await addOneRepMax(db, entry, now);
  });
};
