import { OneRepMax } from './oneRepMax';
import { LoggedSet } from './logs';
import {
  findPrHolder,
  findPrOffer,
  findRepRecordHolders,
  PrOffer,
  RealSingle,
  RepRecordSet,
} from './prDetection';
import { barbell, olympic, pullUp } from './testing/liftKinds';

/** `'142 × 1, 145 × 1'` → sets, so the tables read like the requirements. `''` = no sets. */
const toSets = (text: string): LoggedSet[] =>
  text === ''
    ? []
    : text.split(',').map((set) => {
        const [weightKg, reps] = set.split('×').map(Number);
        return { weightKg, reps, isAmrap: false };
      });

const tested = (kg: number): OneRepMax => ({ kg, source: 'tested' });
const estimated = (kg: number): OneRepMax => ({ kg, source: 'estimated' });
/** A first 1RM and the set it comes from, written `'90 × 5'`. */
const first = (oneRepMax: OneRepMax, fromSet: string): PrOffer => ({
  kind: 'firstOneRepMax',
  oneRepMax,
  fromSet: toSets(fromSet)[0],
});
const newPr = (kg: number): PrOffer => ({ kind: 'newOneRepMax', oneRepMax: tested(kg) });
/** A heaviest single offered against an estimated 1RM. */
const heaviest = (kg: number, previousSingleKg: number | null, estimatedKg: number): PrOffer => ({
  kind: 'heaviestSingle',
  oneRepMax: tested(kg),
  previousSingleKg,
  estimatedKg,
});

describe('findPrOffer', () => {
  // Requirements section 5, Cases, plus a few edges. The third column is the heaviest
  // single before the log (logged or typed); a typed tested 1RM counts as one.
  it.each<[OneRepMax | null, number | null, string, PrOffer | null]>([
    [tested(140), 140, '142 × 1', newPr(142)],
    [tested(140), 140, '113.5 × 8', null], // est. 143.5, but not a single
    [tested(140), 140, '140 × 1', null], // equal
    [estimated(140), null, '140 × 1', heaviest(140, null, 140)], // you hit your estimate
    [estimated(140), 140, '140 × 1', null], // equal to an earlier single: not a PR
    [estimated(140), null, '138 × 1', heaviest(138, null, 140)], // below, but the first single
    [tested(140), 140, '142 × 1, 145 × 1', newPr(145)], // only the heaviest
    [tested(140), 140, '145 × 1, 145 × 1', newPr(145)], // one offer
    [tested(145), 145, '143 × 1', null], // backdated, compared with today's 145
    [tested(145), 145, '148 × 1', newPr(148)], // backdated, beats today's 145
    // The deadlift of 5 Dec, 146.5 estimated (from 116 × 8 since the 8-rep cap).
    [estimated(146.5), null, '120 × 8', null], // est. 152, but not a single: Change
    [estimated(146.5), null, '100 × 1, 100 × 1', heaviest(100, null, 146.5)], // technique day
    [estimated(146.5), 100, '120 × 1', heaviest(120, 100, 146.5)], // closed at 100, asked again
    [estimated(146.5), 140, '135 × 1', null], // not the heaviest single
    [estimated(146.5), 140, '150 × 1', newPr(150)], // above the estimate: a new 1RM
    [estimated(160), 150, '155 × 1', heaviest(155, 150, 160)], // a PR below an estimate set with Change
    [tested(150), 150, '145 × 1', null], // typed 150: 145 is no PR, no sheet
    [tested(150), 150, '155 × 1', newPr(155)],
    [null, null, '80 × 5, 80 × 5, 80 × 5', first(estimated(93), '80 × 5')], // 93.33, down; the first set
    [null, null, '90 × 1, 90 × 5', first(estimated(105), '90 × 5')], // the estimate is higher
    [null, null, '100 × 1, 90 × 3', first(tested(100), '100 × 1')], // est. 99 is lower
    [null, null, '90 × 3, 99 × 1', first(tested(99), '99 × 1')], // tie: tested wins, wherever it is
    [null, null, '100 × 15', null], // no estimate above 8 reps
    [null, null, '70 × 12, 80 × 5', first(estimated(93), '80 × 5')], // the 12 reps are skipped
    [null, null, '', null],
    [tested(140), 140, '', null],
  ])(
    'current %p, heaviest single %p, log %p → %p',
    (oneRepMax, heaviestSingleKg, sets, expected) => {
      expect(findPrOffer(toSets(sets), { oneRepMax, heaviestSingleKg }, barbell, null)).toEqual(
        expected,
      );
    },
  );

  it.each<[OneRepMax | null, number | null, string, PrOffer | null]>([
    [estimated(0), null, '0 × 1', heaviest(0, null, 0)], // bodyweight single hits the estimate
    [tested(0), 0, '5 × 1', newPr(5)],
    [null, null, '16 × 3, 16 × 3, 0 × 9', first(estimated(25.5), '16 × 3')], // 105.6 − 80; 0 × 9 gives none
    [null, null, '0 × 14', null], // bodyweight AMRAP: no estimate
    [null, null, '0 × 5, 0 × 5', first(estimated(13), '0 × 5')], // 93.33 − 80, down
  ])(
    'pull-ups: current %p, heaviest single %p, log %p → %p',
    (oneRepMax, heaviestSingleKg, sets, expected) => {
      expect(findPrOffer(toSets(sets), { oneRepMax, heaviestSingleKg }, pullUp, 80)).toEqual(
        expected,
      );
    },
  );
});

// Requirements section 5, the snatch cases: only a single gives a 1RM.
describe('findPrOffer, an Olympic lift', () => {
  it.each<[OneRepMax | null, number | null, string, PrOffer | null]>([
    [null, null, '70 × 3', null],
    [null, null, '70 × 3, 75 × 1', first(tested(75), '75 × 1')], // 70 × 3 would be 77 on a squat
    [tested(80), 80, '82.5 × 1', newPr(82.5)],
    [tested(80), 80, '82.5 × 2', null],
  ])(
    'current %p, heaviest single %p, log %p → %p',
    (oneRepMax, heaviestSingleKg, sets, expected) => {
      expect(findPrOffer(toSets(sets), { oneRepMax, heaviestSingleKg }, olympic, null)).toEqual(
        expected,
      );
    },
  );
});

describe('findPrOffer, a pull-up with no bodyweight known', () => {
  const nothingYet = { oneRepMax: null, heaviestSingleKg: null };

  it('offers a single, and nothing from more reps', () => {
    expect(findPrOffer(toSets('0 × 5, 10 × 1'), nothingYet, pullUp, null)).toEqual(
      first(tested(10), '10 × 1'),
    );
    expect(findPrOffer(toSets('0 × 5'), nothingYet, pullUp, null)).toBeNull();
  });
});

describe('findPrHolder', () => {
  const single = (kg: number, date: string, savedAt: string, logId: string | null): RealSingle => ({
    kg,
    date,
    savedAt: `${savedAt}T10:00:00.000Z`,
    logId,
  });

  it('is the heaviest single', () => {
    const jan = single(150, '2027-01-12', '2027-01-12', 'jan');
    const mar = single(155, '2027-03-20', '2027-03-20', 'mar');
    expect(findPrHolder([jan, mar])).toBe(mar);
    expect(findPrHolder([mar, jan])).toBe(mar);
  });

  it('on a tie, the first one keeps it: earliest date, then saved first', () => {
    const jan = single(150, '2027-01-12', '2027-01-12', 'jan');
    const mar = single(150, '2027-03-03', '2027-03-03', 'mar');
    expect(findPrHolder([mar, jan])).toBe(jan);
    // Backdated: saved later, but lifted earlier.
    const backdated = single(150, '2027-01-05', '2027-03-04', 'backdated');
    expect(findPrHolder([jan, backdated])).toBe(backdated);
    const sameDaySavedLater = single(150, '2027-01-12', '2027-01-13', 'later');
    expect(findPrHolder([sameDaySavedLater, jan])).toBe(jan);
  });

  it('a typed 1RM can hold it, and then no log does', () => {
    const typed = single(150, '2026-12-01', '2026-12-01', null);
    const logged = single(145, '2026-12-05', '2026-12-05', 'log');
    expect(findPrHolder([typed, logged])?.logId).toBeNull();
  });

  it('is null with no single', () => {
    expect(findPrHolder([])).toBeNull();
  });
});

// Requirements section 5, cases (rep records: 2, 3 and 5 reps). Older logs come first.
describe('findRepRecordHolders', () => {
  /** `'100x5'` → a set of the log `log<index>`, one day after the one before. */
  const parse = (set: string, index: number) => {
    const [kg, reps] = set.split('x').map(Number);
    const day = `2026-12-${String(index + 1).padStart(2, '0')}`;
    return { kg, reps, date: day, savedAt: `${day}T10:00:00.000Z`, logId: `log${index}` };
  };
  const holders = (...sets: string[]) =>
    findRepRecordHolders(
      sets.map(parse).filter((set): set is RepRecordSet => [2, 3, 5].includes(set.reps)),
    ).map((holder) => `${holder.kg}x${holder.reps} ${holder.logId}`);

  it.each([
    ['the first one counts', ['95x5'], ['95x5 log0']],
    ['heavier wins', ['95x5', '100x5'], ['100x5 log1']],
    ['equal: the first keeps it', ['100x5', '100x5'], ['100x5 log0']],
    ['above the 1RM, still a 2RM', ['140x1', '142.5x2'], ['142.5x2 log1']],
    [
      'exact reps: 145 × 3 is not a 2RM',
      ['142.5x2', '115x3', '145x3'],
      ['142.5x2 log0', '145x3 log2'],
    ],
    ['4 and 9 reps are no record', ['115x3', '120x4', '113.5x9'], ['115x3 log0']],
    ['lighter later: the record stays', ['142.5x2', '140x2'], ['142.5x2 log0']],
    ['fewest reps first', ['100x5', '115x3', '125x2'], ['125x2 log2', '115x3 log1', '100x5 log0']],
  ])('%s', (_case, sets, expected) => {
    expect(holders(...sets)).toEqual(expected);
  });

  it('is empty with no set at 2, 3 or 5 reps', () => {
    expect(findRepRecordHolders([])).toEqual([]);
  });
});
