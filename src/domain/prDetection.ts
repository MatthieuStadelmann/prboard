// Rules: docs/requirements.md, section 5.
import { Equipment } from './lifts';
import { LoggedSet } from './logs';
import { calculateOneRepMax, OneRepMax } from './oneRepMax';

/** What the PR sheet offers after a log is saved. */
export type PrOffer =
  /** The lift had no 1RM: the best set becomes the first one; the sheet names it. */
  | { kind: 'firstOneRepMax'; oneRepMax: OneRepMax; fromSet: LoggedSet }
  /** A single heavier than the current 1RM. Always tested. */
  | { kind: 'newOneRepMax'; oneRepMax: OneRepMax }
  /** A single equal to an estimated 1RM: same kilos, now tested. */
  | { kind: 'markTested'; kg: number };

/**
 * Decides what the PR sheet offers for a saved log, or `null` for no sheet.
 *
 * - Only a **single** can beat a 1RM; a multi-rep set never does, whatever its estimate.
 * - Equal is not a PR, except that it can turn an estimated 1RM into a tested one.
 * - Several singles beat it: only the heaviest is offered.
 * - A lift with no 1RM offers the higher of the heaviest single (tested) and the best
 *   Epley estimate (estimated); on a tie, tested wins. Sets above 10 reps give no
 *   estimate, so they never count.
 *
 * Editing, deleting and backdating are the caller's job: remove the log's own 1RM
 * entry first, then pass the 1RM that is current today.
 *
 * @param sets - The log's sets. Weights and reps come from steppers, so they are valid.
 * @param currentOneRepMax - Today's 1RM for the lift, or `null` if it has none.
 * @param equipment - `'barbell'` or `'bodyweight'` (strict pull-ups).
 * @returns The offer, or `null` when nothing is offered.
 * @example
 * findPrOffer([{ weightKg: 142, reps: 1 }], { kg: 140, source: 'tested' }, 'barbell')
 * // { kind: 'newOneRepMax', oneRepMax: { kg: 142, source: 'tested' } }
 * findPrOffer([{ weightKg: 90, reps: 1 }, { weightKg: 90, reps: 5 }], null, 'barbell')
 * // { kind: 'firstOneRepMax', oneRepMax: { kg: 105, source: 'estimated' },
 * //   fromSet: { weightKg: 90, reps: 5 } }
 */
export const findPrOffer = (
  sets: LoggedSet[],
  currentOneRepMax: OneRepMax | null,
  equipment: Equipment,
): PrOffer | null => {
  // A single gives a tested 1RM (the weight itself), 2 to 10 reps an Epley estimate,
  // more reps nothing.
  const estimates = sets.map((set) => calculateOneRepMax(set.weightKg, set.reps, equipment));
  const candidates = estimates.filter((candidate) => candidate !== null);

  if (currentOneRepMax === null) {
    const best = pickHighestOneRepMax(candidates);
    // The first set that gives it: the sheet says "Estimated from 90 × 10".
    return best
      ? { kind: 'firstOneRepMax', oneRepMax: best, fromSet: sets[estimates.indexOf(best)] }
      : null;
  }

  const heaviestSingle = pickHighestOneRepMax(
    candidates.filter((candidate) => candidate.source === 'tested'),
  );
  if (heaviestSingle === null) return null;
  if (heaviestSingle.kg > currentOneRepMax.kg) {
    return { kind: 'newOneRepMax', oneRepMax: heaviestSingle };
  }
  if (heaviestSingle.kg === currentOneRepMax.kg && currentOneRepMax.source === 'estimated') {
    return { kind: 'markTested', kg: currentOneRepMax.kg };
  }
  return null;
};

/** The highest 1RM in the list; on equal kilos, tested beats estimated. `null` if empty. */
const pickHighestOneRepMax = (oneRepMaxes: OneRepMax[]): OneRepMax | null =>
  oneRepMaxes.reduce<OneRepMax | null>((best, candidate) => {
    if (best === null || candidate.kg > best.kg) return candidate;
    if (candidate.kg === best.kg && candidate.source === 'tested') return candidate;
    return best;
  }, null);
