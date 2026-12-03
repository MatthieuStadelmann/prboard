import { OneRepMax } from './oneRepMax';
import { LoggedSet } from './logs';
import { findPrOffer, PrOffer } from './prDetection';

/** `'142 × 1, 145 × 1'` → sets, so the tables read like the requirements. `''` = no sets. */
const toSets = (text: string): LoggedSet[] =>
  text === ''
    ? []
    : text.split(',').map((set) => {
        const [weightKg, reps] = set.split('×').map(Number);
        return { weightKg, reps };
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
const markTested = (kg: number): PrOffer => ({ kind: 'markTested', kg });

describe('findPrOffer', () => {
  // Requirements section 5, Cases, plus a few edges.
  it.each<[OneRepMax | null, string, PrOffer | null]>([
    [tested(140), '142 × 1', newPr(142)],
    [tested(140), '113.5 × 9', null], // est. 147.5, but not a single
    [tested(140), '140 × 1', null], // equal
    [estimated(140), '140 × 1', markTested(140)],
    [estimated(140), '138 × 1', null],
    [tested(140), '142 × 1, 145 × 1', newPr(145)], // only the heaviest
    [tested(140), '145 × 1, 145 × 1', newPr(145)], // one offer
    [tested(145), '143 × 1', null], // backdated, compared with today's 145
    [tested(145), '148 × 1', newPr(148)], // backdated, beats today's 145
    [null, '80 × 5, 80 × 5, 80 × 5', first(estimated(93), '80 × 5')], // 93.33, down; the first set
    [null, '90 × 1, 90 × 5', first(estimated(105), '90 × 5')], // the estimate is higher
    [null, '100 × 1, 90 × 3', first(tested(100), '100 × 1')], // est. 99 is lower
    [null, '90 × 3, 99 × 1', first(tested(99), '99 × 1')], // tie: tested wins, wherever it is
    [null, '100 × 15', null], // no estimate above 10 reps
    [null, '70 × 12, 80 × 5', first(estimated(93), '80 × 5')], // the 12 reps are skipped
    [null, '', null],
    [tested(140), '', null],
  ])('current %p, log %p → %p', (current, sets, expected) => {
    expect(findPrOffer(toSets(sets), current, 'barbell')).toEqual(expected);
  });

  it.each<[OneRepMax | null, string, PrOffer | null]>([
    [estimated(0), '0 × 1', markTested(0)], // bodyweight single
    [tested(0), '5 × 1', newPr(5)],
    [null, '16 × 3, 16 × 3, 0 × 9', first(estimated(17.5), '16 × 3')], // 17.6, down
    [null, '0 × 14', null], // bodyweight AMRAP: no estimate
  ])('pull-ups: current %p, log %p → %p', (current, sets, expected) => {
    expect(findPrOffer(toSets(sets), current, 'bodyweight')).toEqual(expected);
  });
});
