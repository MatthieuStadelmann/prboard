// Rules: docs/requirements.md, sections 3, 6 and 7.
// The lift service: one function per thing the user does with their lifts. It
// combines the repositories (SQL only, src/db) with the rules in src/domain, and owns
// the transactions. Screens reach the lifts through here, never through the repositories.
import type { Database } from '@/db/database';
import {
  Lift,
  getLift,
  insertLift,
  listLifts,
  updateChosenBarKg,
  updateLiftHidden,
} from '@/db/liftsRepository';
import { LastLog, listLastLogPerLift } from '@/db/logsRepository';
import { addOneRepMax, getCurrentOneRepMax, OneRepMaxEntry } from '@/db/oneRepMaxesRepository';
import { LiftKey, LIFTS, sortByRecentUse } from '@/domain/lifts';
import { OneRepMax } from '@/domain/oneRepMax';
import { BarKg } from '@/domain/plates';
import { NewRecord } from '@/domain/prDetection';
import { getNewRecord } from './logService';

/** A row of the Lifts list. */
export type LiftOverview = Lift & {
  /** `null` = no 1RM yet: the row prompts to set one. */
  currentOneRepMax: OneRepMaxEntry | null;
  /** `null` = never logged. */
  lastLog: Pick<LastLog, 'date' | 'savedAt'> | null;
  /** A recent record that beat an earlier one: the row shows "New 3RM 125". */
  newRecord: NewRecord | null;
};

const assertAtLeastOneVisible = (visibleKeys: LiftKey[]) => {
  if (visibleKeys.length === 0) throw new Error('At least one lift must stay visible');
};

/**
 * Whether onboarding ran: it saves all six lifts at once (hidden or not), so any lift
 * at all means it did. Onboarding is shown once (requirements section 6).
 */
export const hasSetUpLifts = async (db: Database): Promise<boolean> =>
  (await listLifts(db)).length > 0;

/**
 * Onboarding's last tap ("Start using PR Board"): saves all six lifts (any not in
 * `visibleKeys` hidden, so Edit lifts only flips them) and the 1RMs typed or estimated on
 * "Your 1RMs". One transaction: nothing is saved if anything fails.
 *
 * @param visibleKeys - The lifts to show, at least one (onboarding shows all six).
 * @param oneRepMaxes - Only the lifts whose field was filled; empty fields are left out.
 * @param today - The phone's local date, '2026-11-29'.
 * @throws If `visibleKeys` is empty, or onboarding already ran (the lifts exist).
 */
export const setUpLifts = async (
  db: Database,
  {
    visibleKeys,
    oneRepMaxes,
    today,
  }: {
    visibleKeys: LiftKey[];
    oneRepMaxes: { key: LiftKey; oneRepMax: OneRepMax }[];
    today: string;
  },
): Promise<void> => {
  assertAtLeastOneVisible(visibleKeys);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const lift of LIFTS) {
      const liftId = await insertLift(
        db,
        { key: lift.key, isHidden: !visibleKeys.includes(lift.key) },
        now,
      );
      const typed = oneRepMaxes.find((entry) => entry.key === lift.key);
      if (typed) {
        await addOneRepMax(db, { ...typed.oneRepMax, liftId, date: today, logId: null });
      }
    }
  });
};

/**
 * Saves Edit lifts: the ticked lifts become visible, the others hidden. Nothing is
 * deleted: a hidden lift's 1RMs and logs come back when it's ticked again.
 *
 * @throws If `visibleKeys` is empty (the Lifts list is never empty).
 */
export const updateVisibleLifts = async (db: Database, visibleKeys: LiftKey[]): Promise<void> => {
  assertAtLeastOneVisible(visibleKeys);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const lift of LIFTS) {
      await updateLiftHidden(db, lift.key, !visibleKeys.includes(lift.key), now);
    }
  });
};

/**
 * The Lifts list: the visible lifts with their current 1RM and what's new, the most
 * recently logged first, never-logged ones after in the fixed order.
 *
 * @param today - The calendar day today, '2026-12-08': a record is new for 14 days.
 */
export const listLiftOverviews = async (db: Database, today: string): Promise<LiftOverview[]> => {
  const lastLogs = await listLastLogPerLift(db);
  const overviews: LiftOverview[] = [];
  for (const lift of await listLifts(db)) {
    if (lift.isHidden) continue;
    const lastLog = lastLogs.find((log) => log.liftId === lift.id);
    overviews.push({
      ...lift,
      currentOneRepMax: await getCurrentOneRepMax(db, lift.id),
      lastLog: lastLog ? { date: lastLog.date, savedAt: lastLog.savedAt } : null,
      newRecord: lastLog ? await getNewRecord(db, lift.id, today) : null,
    });
  }
  return sortByRecentUse(overviews);
};

/** Lift detail: the lift with its current 1RM. */
export type LiftDetails = Lift & {
  /** `null` = no 1RM yet: the detail shows the empty state instead of the % table. */
  currentOneRepMax: OneRepMaxEntry | null;
};

/**
 * Lift detail's header and % table, and what Log session starts from. Throws if the
 * lift doesn't exist: the screen then shows "Couldn't read your data".
 */
export const getLiftDetails = async (db: Database, liftId: string): Promise<LiftDetails> => {
  const lift = await getLift(db, liftId);
  if (!lift) throw new Error(`No lift ${liftId}`);
  return { ...lift, currentOneRepMax: await getCurrentOneRepMax(db, liftId) };
};

/**
 * A 1RM typed on the lift screen (empty state, or "I know my 1RM"). It becomes the
 * current 1RM; the history keeps the old one.
 */
export const saveTypedOneRepMax = (
  db: Database,
  liftId: string,
  oneRepMax: OneRepMax,
  date: string,
): Promise<OneRepMaxEntry> => addOneRepMax(db, { ...oneRepMax, liftId, date, logId: null });

/**
 * The bar toggle on the lift detail.
 *
 * @param barKg - 20 or 15; `null` goes back to the default (requirements section 3).
 */
export const chooseBar = (db: Database, liftId: string, barKg: BarKg | null): Promise<void> =>
  updateChosenBarKg(db, liftId, barKg);
