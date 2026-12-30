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
import { countLogs, listLogDetails } from '@/db/logsRepository';
import { addOneRepMax, getCurrentOneRepMax, OneRepMaxEntry } from '@/db/oneRepMaxesRepository';
import { getBodyweightKg } from '@/db/profileRepository';
import { LiftGroup, LiftKey, LIFT_GROUPS, LIFTS } from '@/domain/lifts';
import { OneRepMax } from '@/domain/oneRepMax';
import { BarKg } from '@/domain/plates';
import { readShowsOlympicLifts } from './profileService';

/** A row of the Lifts list. */
export type LiftOverview = Lift & {
  /** `null` = no 1RM yet: the row prompts to set one. */
  currentOneRepMax: OneRepMaxEntry | null;
  /** The day of its last log, '2026-12-17': the row shows "Last 17 Dec". `null` = never logged. */
  lastLiftedOn: string | null;
};

const assertAtLeastOneVisible = (visibleKeys: LiftKey[]) => {
  if (visibleKeys.length === 0) throw new Error('At least one lift must stay visible');
};

/**
 * Whether onboarding ran: it saves every lift at once (hidden or not), so any lift
 * at all means it did. Onboarding is shown once (requirements section 6).
 */
export const hasSetUpLifts = async (db: Database): Promise<boolean> =>
  (await listLifts(db)).length > 0;

/**
 * Onboarding's "Get started": saves every lift (any not in `visibleKeys` hidden, so
 * hiding and adding only flip them), with any 1RMs given (none from onboarding; tests seed
 * some). One transaction: nothing is saved if anything fails.
 *
 * @param visibleKeys - The lifts to show, at least one; by default all but the `startsHidden` ones.
 * @param oneRepMaxes - The lifts that start with a 1RM; the others have none.
 * @param today - The phone's local date, '2026-11-29'.
 * @throws If `visibleKeys` is empty, or onboarding already ran (the lifts exist).
 */
export const setUpLifts = async (
  db: Database,
  {
    visibleKeys = LIFTS.filter((lift) => !lift.startsHidden).map((lift) => lift.key),
    oneRepMaxes,
    today,
  }: {
    visibleKeys?: LiftKey[];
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
        await addOneRepMax(db, { ...typed.oneRepMax, liftId, date: today, logId: null }, now);
      }
    }
  });
};

/**
 * At app start: saves the lifts an app update brought, so a phone that already ran
 * onboarding gets them too. Its other lifts, 1RMs and logs don't change. Does nothing
 * before onboarding, which saves every lift itself.
 */
export const addMissingLifts = async (db: Database): Promise<void> => {
  const savedKeys = (await listLifts(db)).map((lift) => lift.key);
  if (savedKeys.length === 0) return;
  const missing = LIFTS.filter((lift) => !savedKeys.includes(lift.key));
  if (missing.length === 0) return;
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const lift of missing) {
      await insertLift(db, { key: lift.key, isHidden: lift.startsHidden }, now);
    }
  });
};

const getKnownLift = async (db: Database, liftId: string): Promise<Lift> => {
  const lift = await getLift(db, liftId);
  if (!lift) throw new Error(`No lift ${liftId}`);
  return lift;
};

const isOnlyVisible = async (db: Database, liftId: string, group: LiftGroup): Promise<boolean> => {
  const visible = (await listLifts(db)).filter((lift) => !lift.isHidden && lift.group === group);
  return visible.length === 1 && visible[0].id === liftId;
};

/**
 * "Hide from list" (Lift detail, a row's long-press menu or its VoiceOver action): the
 * lift leaves the Lifts list and waits in Add lift. Nothing is deleted: its 1RMs and
 * logs come back with it (section 7).
 *
 * @throws If it's the last lift in its tab: one lift always stays.
 */
export const hideLift = async (db: Database, liftId: string): Promise<void> => {
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    const { group } = await getKnownLift(db, liftId);
    if (await isOnlyVisible(db, liftId, group)) {
      throw new Error('At least one lift must stay visible');
    }
    await updateLiftHidden(db, liftId, true, now);
  });
};

/** Add lift, or Undo after a hide: the lift is back on the list with its 1RMs and logs. */
export const showLift = (db: Database, liftId: string): Promise<void> =>
  updateLiftHidden(db, liftId, false, new Date().toISOString());

/** Every lift, hidden ones included, without the Olympic ones if the settings say No. */
const listOfferedLifts = async (db: Database): Promise<Lift[]> => {
  const showsOlympicLifts = await readShowsOlympicLifts(db);
  return (await listLifts(db)).filter((lift) => showsOlympicLifts || lift.group !== 'olympic');
};

/** The tabs with a lift waiting in Add lift: only those end on "+ Add lift". */
export const listGroupsWithHiddenLifts = async (db: Database): Promise<LiftGroup[]> => {
  const hidden = (await listOfferedLifts(db)).filter((lift) => lift.isHidden);
  return LIFT_GROUPS.filter((group) => hidden.some((lift) => lift.group === group));
};

/** A row of the Add lift sheet: a hidden lift, with what it brings back. */
export type HiddenLift = Lift & {
  /** `null` = no 1RM. */
  currentOneRepMax: OneRepMaxEntry | null;
  /** Its logs, deleted ones left out: "9 sessions". */
  logCount: number;
};

/** The Add lift sheet: the hidden lifts. Unsorted: the sheet sorts by the names it shows. */
export const listHiddenLifts = async (db: Database): Promise<HiddenLift[]> => {
  const hidden: HiddenLift[] = [];
  for (const lift of await listOfferedLifts(db)) {
    if (!lift.isHidden) continue;
    hidden.push({
      ...lift,
      currentOneRepMax: await getCurrentOneRepMax(db, lift.id),
      logCount: await countLogs(db, lift.id),
    });
  }
  return hidden;
};

/**
 * The Lifts list: the visible lifts with their current 1RM and the day each was last
 * lifted (its newest log, as Sessions orders them). Unsorted: the list sorts by the
 * names it shows (section 7).
 */
export const listLiftOverviews = async (db: Database): Promise<LiftOverview[]> => {
  const overviews: LiftOverview[] = [];
  for (const lift of await listOfferedLifts(db)) {
    if (lift.isHidden) continue;
    overviews.push({
      ...lift,
      currentOneRepMax: await getCurrentOneRepMax(db, lift.id),
      lastLiftedOn: (await listLogDetails(db, lift.id, 1))[0]?.date ?? null,
    });
  }
  return overviews;
};

/** Lift detail: the lift with its current 1RM. */
export type LiftDetails = Lift & {
  /** `null` = no 1RM yet: the detail shows the empty state instead of the % table. */
  currentOneRepMax: OneRepMaxEntry | null;
  /** The only lift in its tab of the Lifts list: no "Hide from list", one stays (section 7). */
  isLastInGroup: boolean;
  /** What the lifter weighs, for pull-up estimates and percentages; `null` = not known. */
  bodyweightKg: number | null;
};

/**
 * Lift detail's header and % table, and what Log session starts from. Throws if the
 * lift doesn't exist: the screen then shows "Couldn't read your data".
 */
export const getLiftDetails = async (db: Database, liftId: string): Promise<LiftDetails> => {
  const lift = await getKnownLift(db, liftId);
  return {
    ...lift,
    currentOneRepMax: await getCurrentOneRepMax(db, liftId),
    isLastInGroup: await isOnlyVisible(db, liftId, lift.group),
    bodyweightKg: await getBodyweightKg(db),
  };
};

/**
 * A 1RM from the Set 1RM sheet (a single, or estimated from a set). It becomes the
 * current 1RM; the history keeps the old one.
 */
export const saveTypedOneRepMax = (
  db: Database,
  liftId: string,
  oneRepMax: OneRepMax,
  date: string,
): Promise<OneRepMaxEntry> =>
  addOneRepMax(db, { ...oneRepMax, liftId, date, logId: null }, new Date().toISOString());

/**
 * The bar toggle on the lift detail.
 *
 * @param barKg - 20 or 15; `null` goes back to the default (requirements section 3).
 */
export const chooseBar = (db: Database, liftId: string, barKg: BarKg | null): Promise<void> =>
  updateChosenBarKg(db, liftId, barKg, new Date().toISOString());
