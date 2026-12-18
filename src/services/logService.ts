// Rules: docs/requirements.md, sections 4, 5 and 7.
// The log service: one function per thing the user does with a log. It combines the
// repositories (SQL only, src/db) with the rules in src/domain, and owns the
// transactions. Screens reach the logs through here, never through the repositories.
import { randomUUID } from 'expo-crypto';
import type { Database } from '@/db/database';
import { getLift } from '@/db/liftsRepository';
import {
  getLogDetails,
  insertLog,
  listRecentLogDetails,
  softDeleteLog,
  updateLogDetails,
} from '@/db/logsRepository';
import {
  addOneRepMax,
  findOneRepMaxSetByLog,
  getCurrentOneRepMax,
  getCurrentOneRepMaxWithout,
  getLatestTypedOneRepMax,
  OneRepMaxEntry,
  softDeleteOneRepMaxSetByLog,
  updateOneRepMaxDateForLog,
} from '@/db/oneRepMaxesRepository';
import {
  DatedSet,
  getSets,
  insertSets,
  listLoggedSetsAt,
  softDeleteSets,
} from '@/db/setsRepository';
import type { AmrapOffer } from '@/domain/amrap';
import { endsOnAmrap, findHeaviestSet, haveSameSets, Log, LoggedSet } from '@/domain/logs';
import {
  findNewRecord,
  findPrHolder,
  findPrOffer,
  findRepRecordHolders,
  NewRecord,
  PrOffer,
  RealSingle,
  REP_RECORD_COUNTS,
  RepRecordCount,
  RepRecordSet,
} from '@/domain/prDetection';
import { findAmrapOffer } from './amrapService';

// ── Read ──

/** A row of Last sessions on the lift detail, and of History. */
export type LogSummary = Pick<Log, 'id' | 'date' | 'note'> & {
  /**
   * The log's set (section 7): the set of the record its badge shows, else its heaviest.
   * Its `isAmrap` puts "AMRAP" after it on the row (section 4).
   */
  set: LoggedSet;
  /**
   * The badge: the fewest reps among the records the log holds. 1 = it holds the PR,
   * the heaviest single (red); 2, 3 or 5 = a rep record ("5RM PR", ink). `null` = none.
   */
  recordReps: 1 | RepRecordCount | null;
};

const toRealSingle = (set: DatedSet) => ({
  kg: set.weightKg,
  date: set.date,
  savedAt: set.createdAt,
  logId: set.logId,
});

/**
 * Every single that counts for the PR: the logged 1-rep sets, and the latest typed 1RM
 * if it's tested (requirements sections 5 and 6), without `exceptLogId`'s, the log
 * being checked.
 */
const listRealSingles = async (
  db: Database,
  liftId: string,
  exceptLogId: string | null,
): Promise<RealSingle[]> => {
  const logged = (await listLoggedSetsAt(db, liftId, [1]))
    .filter((single) => single.logId !== exceptLogId)
    .map(toRealSingle);
  const typed = await getLatestTypedOneRepMax(db, liftId);
  return typed?.source === 'tested'
    ? [...logged, { kg: typed.kg, date: typed.date, savedAt: typed.createdAt, logId: null }]
    : logged;
};

/** A log with its sets, for the edit screen. `null` if it doesn't exist or was deleted. */
export const getLog = async (db: Database, logId: string): Promise<Log | null> => {
  const details = await getLogDetails(db, logId);
  return details ? { ...details, sets: await getSets(db, logId) } : null;
};

/**
 * Whether the lift's latest log (the Last sessions order) ended on an AMRAP: a new log
 * then starts with "Last set AMRAP" on (section 4). `false` for a lift with no log.
 */
export const didLatestLogEndOnAmrap = async (db: Database, liftId: string): Promise<boolean> => {
  const [latest] = await listRecentLogDetails(db, liftId, 1);
  return latest ? endsOnAmrap(await getSets(db, latest.id)) : false;
};

/**
 * The lift's logged sets at 2, 3 and 5 reps: the candidates for its rep records. An
 * AMRAP never counts toward one, not even the 5RM (section 5).
 */
const listRepRecordSets = async (db: Database, liftId: string): Promise<RepRecordSet[]> =>
  (await listLoggedSetsAt(db, liftId, REP_RECORD_COUNTS))
    .filter((set) => !set.isAmrap)
    .map((set) => ({
      ...toRealSingle(set),
      // The query only returns these rep counts.
      reps: set.reps as RepRecordCount,
    }));

/**
 * Last sessions and History: a lift's logs, newest first (by date, and on the same date
 * the one saved last first), each with its badge and its set (section 7). No `limit` =
 * every log (History).
 */
export const listRecentLogs = async (
  db: Database,
  liftId: string,
  limit?: number,
): Promise<LogSummary[]> => {
  const prHolder = findPrHolder(await listRealSingles(db, liftId, null));
  // Fewest reps first, so a log holding several shows the lowest (1RM over 2RM…).
  const records = [
    ...(prHolder ? [{ ...prHolder, reps: 1 as const }] : []),
    ...findRepRecordHolders(await listRepRecordSets(db, liftId)),
  ];
  const summaries: LogSummary[] = [];
  for (const log of await listRecentLogDetails(db, liftId, limit)) {
    const record = records.find((holder) => holder.logId === log.id);
    const sets = await getSets(db, log.id);
    // The record's own set, so the row knows whether it was the AMRAP.
    const recordSet =
      record && sets.find((set) => set.weightKg === record.kg && set.reps === record.reps);
    summaries.push({
      id: log.id,
      date: log.date,
      note: log.note,
      set: record
        ? (recordSet ?? { weightKg: record.kg, reps: record.reps, isAmrap: false })
        : findHeaviestSet(sets),
      recordReps: record?.reps ?? null,
    });
  }
  return summaries;
};

/**
 * The record the Lifts list shows as new for a lift (section 7): held by its latest
 * log, lifted less than 14 days before `today`, beating an earlier one. `null` = none.
 */
export const getNewRecord = async (
  db: Database,
  liftId: string,
  today: string,
): Promise<NewRecord | null> => {
  const [latestLog] = await listRecentLogDetails(db, liftId, 1);
  if (!latestLog) return null;
  const singles = (await listRealSingles(db, liftId, null)).map((single) => ({
    ...single,
    reps: 1 as const,
  }));
  return findNewRecord([...singles, ...(await listRepRecordSets(db, liftId))], latestLog, today);
};

// ── Save ──

/** A saved log and which sheet comes next: the PR sheet, the AMRAP sheet, or none. */
export type SavedLog = {
  log: Log;
  prOffer: PrOffer | null;
  /** "Your 1RM may be too low" (section 5). Never with a PR offer: the PR wins. */
  amrapOffer: AmrapOffer | null;
  /**
   * The 1RM the log was checked against, for "Your 1RM was 140 kg." Not the 1RM from
   * before the save: editing a PR log first removes the 1RM it set. `null` = none.
   */
  comparedOneRepMaxKg: number | null;
};

const assertHasSets = (sets: LoggedSet[]) => {
  if (sets.length === 0) throw new Error('A log has at least one set');
};

/**
 * Runs PR detection for a saved log against the lift's current 1RM and the heaviest
 * single before it (the log's own singles left out), then, without a PR offer, the
 * AMRAP check: one sheet per save, and the PR wins (section 5).
 */
const detectOffers = async (db: Database, log: Log): Promise<Omit<SavedLog, 'log'>> => {
  const lift = await getLift(db, log.liftId);
  if (!lift) throw new Error(`Unknown lift: ${log.liftId}`);
  const current = await getCurrentOneRepMax(db, log.liftId);
  const heaviestSingle = findPrHolder(await listRealSingles(db, log.liftId, log.id));
  const prOffer = findPrOffer(
    log.sets,
    { oneRepMax: current, heaviestSingleKg: heaviestSingle?.kg ?? null },
    lift.equipment,
  );
  return {
    prOffer,
    amrapOffer: prOffer ? null : await findAmrapOffer(db, log),
    comparedOneRepMaxKg: current?.kg ?? null,
  };
};

/**
 * Saves a new log and runs PR detection, then the AMRAP check. Nothing is added to the
 * 1RM history here: that waits for a sheet's "yes" (`acceptPrOffer`,
 * `saveAmrapEstimate`), so closing the PR sheet changes nothing.
 *
 * @throws If `sets` is empty (Save is disabled without a set).
 */
export const saveNewLog = async (db: Database, input: Omit<Log, 'id'>): Promise<SavedLog> => {
  assertHasSets(input.sets);
  const log: Log = { id: randomUUID(), ...input };
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await insertLog(db, log, now);
    await insertSets(db, log.id, log.sets, now);
  });
  return { log, ...(await detectOffers(db, log)) };
};

/**
 * Saves an edited log. When the **sets** change, the 1RM the log set is removed and
 * PR detection runs again (145 → 142 offers 142; → 138 brings back 140). When only the
 * note, date or % change, the 1RM stays (its date follows the log) and there is no sheet
 * (neither PR nor AMRAP): fixing a typo never loses a PR.
 *
 * @throws If `sets` is empty, or the log doesn't exist.
 */
export const saveEditedLog = async (
  db: Database,
  logId: string,
  changes: Pick<Log, 'date' | 'note' | 'sets' | 'percent'>,
): Promise<SavedLog> => {
  assertHasSets(changes.sets);
  const before = await getLog(db, logId);
  if (!before) throw new Error(`Unknown log: ${logId}`);
  const log: Log = { ...before, ...changes };
  const setsChanged = !haveSameSets(before.sets, log.sets);
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await updateLogDetails(db, logId, log, now);
    if (setsChanged) {
      await softDeleteSets(db, logId, now);
      await insertSets(db, logId, log.sets, now);
      await softDeleteOneRepMaxSetByLog(db, logId, now);
    } else {
      await updateOneRepMaxDateForLog(db, logId, log.date, now);
    }
  });

  if (!setsChanged) {
    const current = await getCurrentOneRepMax(db, log.liftId);
    return { log, prOffer: null, amrapOffer: null, comparedOneRepMaxKg: current?.kg ?? null };
  }
  return { log, ...(await detectOffers(db, log)) };
};

/**
 * The PR sheet's "yes": adds the offered 1RM to the history, dated and linked to the
 * log, so deleting the log brings the previous 1RM back. A heaviest single that hits
 * the estimate adds a new tested row with the same kilos, undone the same way.
 */
export const acceptPrOffer = (
  db: Database,
  log: Pick<Log, 'id' | 'liftId' | 'date'>,
  offer: PrOffer,
): Promise<OneRepMaxEntry> =>
  addOneRepMax(
    db,
    { ...offer.oneRepMax, liftId: log.liftId, date: log.date, logId: log.id },
    new Date().toISOString(),
  );

// ── Delete ──

/** For the delete confirmation: "This log set your 1RM (145). Deleting it brings back 140." */
export type LogDeletionPreview = {
  removedKg: number;
  /** `null` = the lift goes back to having no 1RM. */
  restoredKg: number | null;
};

/**
 * What deleting a log does to the 1RM, for the confirmation. `null` when the 1RM
 * doesn't change: the log set none, or a later 1RM replaced it.
 */
export const previewLogDeletion = async (
  db: Database,
  logId: string,
): Promise<LogDeletionPreview | null> => {
  const setByLog = await findOneRepMaxSetByLog(db, logId);
  if (!setByLog) return null;
  const current = await getCurrentOneRepMax(db, setByLog.liftId);
  if (current?.id !== setByLog.id) return null;
  const restored = await getCurrentOneRepMaxWithout(db, setByLog);
  return { removedKg: setByLog.kg, restoredKg: restored?.kg ?? null };
};

/** Deletes a log with its sets and the 1RM it set: the previous 1RM comes back. */
export const deleteLog = async (db: Database, logId: string): Promise<void> => {
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await softDeleteLog(db, logId, now);
    await softDeleteSets(db, logId, now);
    await softDeleteOneRepMaxSetByLog(db, logId, now);
  });
};
