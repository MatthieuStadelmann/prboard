// Rules: docs/requirements.md, section 5.
import { Equipment } from './lifts';
import { haveSameAmrap, LoggedSet } from './logs';
import { calculateOneRepMax, OneRepMax } from './oneRepMax';

/** What the PR sheet offers after a log is saved. */
export type PrOffer =
  /** The lift had no 1RM: the best set becomes the first one; the sheet names it. */
  | { kind: 'firstOneRepMax'; oneRepMax: OneRepMax; fromSet: LoggedSet }
  /** A single heavier than the current 1RM. Always tested. */
  | { kind: 'newOneRepMax'; oneRepMax: OneRepMax }
  /**
   * The 1RM is an estimate and this single is the heaviest you've really lifted, even at
   * or below the estimate: offered as the tested 1RM, a real lift replacing a guess.
   */
  | {
      kind: 'heaviestSingle';
      oneRepMax: OneRepMax;
      /** The heaviest single before this log; `null` = this is the first. */
      previousSingleKg: number | null;
      estimatedKg: number;
    };

/** What a log is checked against. */
export type PrBaseline = {
  /** Today's 1RM for the lift, or `null` if it has none. */
  oneRepMax: OneRepMax | null;
  /** The heaviest single lifted before this log (logged or typed), or `null`. */
  heaviestSingleKg: number | null;
};

/**
 * Decides what the PR sheet offers for a saved log, or `null` for no sheet.
 *
 * - Only a **single** can beat a 1RM; a multi-rep set never does, whatever its estimate.
 * - Equal is not a PR. Several singles beat it: only the heaviest is offered.
 * - While the 1RM is **estimated**, a new heaviest single is offered even at or below
 *   it ("First tested 1RM", "New PR"): the user picks the real lift or keeps the guess.
 * - A lift with no 1RM offers the higher of the heaviest single (tested) and the best
 *   Epley estimate (estimated); on a tie, tested wins. Sets above 8 reps give no
 *   estimate, so they never count.
 *
 * Editing, deleting and backdating are the caller's job: pass the 1RM that is current
 * today and the heaviest single without this log's.
 *
 * @param sets - The log's sets. Weights and reps come from steppers, so they are valid.
 * @param baseline - Today's 1RM and the heaviest single before this log.
 * @param equipment - `'barbell'` or `'bodyweight'` (strict pull-ups).
 * @param bodyweightKg - For pull-up estimates; `null` = not known, so only a single counts.
 * @returns The offer, or `null` when nothing is offered.
 * @example
 * findPrOffer([{ weightKg: 142, reps: 1 }], { oneRepMax: { kg: 140, source: 'tested' }, heaviestSingleKg: 140 }, 'barbell', null)
 * // { kind: 'newOneRepMax', oneRepMax: { kg: 142, source: 'tested' } }
 * findPrOffer([{ weightKg: 140, reps: 1 }], { oneRepMax: { kg: 146.5, source: 'estimated' }, heaviestSingleKg: null }, 'barbell', null)
 * // { kind: 'heaviestSingle', oneRepMax: { kg: 140, source: 'tested' },
 * //   previousSingleKg: null, estimatedKg: 146.5 }
 */
export const findPrOffer = (
  sets: LoggedSet[],
  { oneRepMax: current, heaviestSingleKg }: PrBaseline,
  equipment: Equipment,
  bodyweightKg: number | null,
): PrOffer | null => {
  // A single gives a tested 1RM (the weight itself), 2 to 8 reps an Epley estimate,
  // more reps nothing.
  const estimates = sets.map((set) =>
    calculateOneRepMax(set.weightKg, set.reps, equipment, bodyweightKg),
  );
  const candidates = estimates.filter((candidate) => candidate !== null);

  if (current === null) {
    const best = pickHighestOneRepMax(candidates);
    // The first set that gives it: the sheet says "Estimated from 90 × 10".
    return best
      ? { kind: 'firstOneRepMax', oneRepMax: best, fromSet: sets[estimates.indexOf(best)] }
      : null;
  }

  const single = pickHighestOneRepMax(
    candidates.filter((candidate) => candidate.source === 'tested'),
  );
  if (single === null) return null;
  if (single.kg > current.kg) return { kind: 'newOneRepMax', oneRepMax: single };
  const isNewHeaviestSingle = heaviestSingleKg === null || single.kg > heaviestSingleKg;
  if (current.source === 'estimated' && isNewHeaviestSingle) {
    return {
      kind: 'heaviestSingle',
      oneRepMax: single,
      previousSingleKg: heaviestSingleKg,
      estimatedKg: current.kg,
    };
  }
  return null;
};

/** Whether two sheets would offer the same 1RM: an edit that changes nothing about it. */
export const isSamePrOffer = (before: PrOffer | null, after: PrOffer | null): boolean =>
  before?.kind === after?.kind &&
  before?.oneRepMax.kg === after?.oneRepMax.kg &&
  before?.oneRepMax.source === after?.oneRepMax.source;

/**
 * Whether the set that earned a log's 1RM is still there after an edit, so the 1RM stays.
 * A tested one needs its single; one from the AMRAP sheet needs that AMRAP unchanged (its
 * kilos may come from the stepper); a first 1RM needs a set that gives the same estimate,
 * or the strongest set as it was: a pull-up's kilos can't be worked out again once the
 * bodyweight has changed.
 *
 * @param hadOneRepMaxBefore - Whether the lift had a 1RM when this one was saved: an
 *   estimate can then only come from the AMRAP sheet.
 * @param bodyweightKg - Today's, for pull-ups; `null` = not known.
 */
export const isOneRepMaxStillEarned = (
  earned: OneRepMax,
  { before, after }: { before: LoggedSet[]; after: LoggedSet[] },
  hadOneRepMaxBefore: boolean,
  equipment: Equipment,
  bodyweightKg: number | null,
): boolean => {
  const givesIt = (set: LoggedSet) => {
    const given = calculateOneRepMax(set.weightKg, set.reps, equipment, bodyweightKg);
    return given?.kg === earned.kg && given.source === earned.source;
  };
  if (earned.source === 'tested') return after.some(givesIt);
  const isFromAmrapSheet = hadOneRepMaxBefore || (equipment === 'barbell' && !before.some(givesIt));
  if (isFromAmrapSheet) return haveSameAmrap(before, after);
  const strongest = findStrongestSet(before, equipment, bodyweightKg);
  return after.some(
    (set) => givesIt(set) || (set.weightKg === strongest?.weightKg && set.reps === strongest.reps),
  );
};

/** The set with the best Epley estimate. On pull-ups an unknown bodyweight counts as 0. */
const findStrongestSet = (
  sets: LoggedSet[],
  equipment: Equipment,
  bodyweightKg: number | null,
): LoggedSet | null => {
  const estimates = sets.map((set) =>
    set.reps === 1
      ? null
      : calculateOneRepMax(set.weightKg, set.reps, equipment, bodyweightKg ?? 0),
  );
  const best = pickHighestOneRepMax(estimates.filter((estimate) => estimate !== null));
  return best && sets[estimates.indexOf(best)];
};

/** A single that counts for the PR: a logged 1-rep set, or a typed tested 1RM. */
export type RealSingle = {
  kg: number;
  /** The day it was lifted: the log's date, or the date the 1RM was typed. */
  date: string;
  /** When it was saved, ISO: breaks a tie on the same date. */
  savedAt: string;
  /** The log it's in; `null` = a typed 1RM, which no log carries. */
  logId: string | null;
};

/**
 * The single holding the PR (the red badge): the heaviest. On a tie the first one
 * keeps it, since equal is not a PR: the earliest date, then the one saved first.
 * Rep records are picked the same way among the sets at their rep count.
 *
 * @returns The holder, or `null` when there is no single. A typed holder (`logId`
 * `null`) means no log gets the badge.
 */
export const findPrHolder = <Single extends RealSingle>(singles: Single[]): Single | null =>
  singles.reduce<Single | null>((holder, single) => {
    if (holder === null || single.kg > holder.kg) return single;
    if (single.kg < holder.kg) return holder;
    const isEarlier =
      single.date < holder.date || (single.date === holder.date && single.savedAt < holder.savedAt);
    return isEarlier ? single : holder;
  }, null);

/** The rep counts that have a record besides the 1RM (requirements section 5, P12). */
export const REP_RECORD_COUNTS = [2, 3, 5] as const;
export type RepRecordCount = (typeof REP_RECORD_COUNTS)[number];

/** A logged set at a record rep count: a candidate for that count's record. */
export type RepRecordSet = RealSingle & { reps: RepRecordCount; logId: string };

/**
 * The set holding each rep record (2RM, 3RM, 5RM): the heaviest set at exactly that
 * rep count, worked out from the logs, nothing stored (section 5, P10). On a tie the
 * first one keeps it, as for the PR. A set counts only for its own rep count: 145 × 3
 * is a 3RM, not also a 2RM.
 *
 * @returns One holder per rep count that has a set, fewest reps first.
 * @example
 * findRepRecordHolders([{ kg: 95, reps: 5, … }, { kg: 100, reps: 5, … }, { kg: 145, reps: 3, … }])
 * // [the 145 × 3, the 100 × 5]
 */
export const findRepRecordHolders = (sets: RepRecordSet[]): RepRecordSet[] =>
  REP_RECORD_COUNTS.map((reps) => findPrHolder(sets.filter((set) => set.reps === reps))).filter(
    (holder) => holder !== null,
  );

/** The highest 1RM in the list; on equal kilos, tested beats estimated. `null` if empty. */
const pickHighestOneRepMax = (oneRepMaxes: OneRepMax[]): OneRepMax | null =>
  oneRepMaxes.reduce<OneRepMax | null>((best, candidate) => {
    if (best === null || candidate.kg > best.kg) return candidate;
    if (candidate.kg === best.kg && candidate.source === 'tested') return candidate;
    return best;
  }, null);
