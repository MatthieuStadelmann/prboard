import type { LiftKind } from '@/domain/lifts';
import type { OneRepMax } from '@/domain/oneRepMax';
import { barbell, olympic, pullUp } from '@/domain/testing/liftKinds';
import {
  EMPTY_DRAFT,
  isEmptyDraft,
  OneRepMaxDraft,
  readDraftOneRepMax,
  settleDraftText,
} from './oneRepMaxDraft';

const set = (weightText: string, reps: number, nudgeKg = 0): OneRepMaxDraft => ({
  weightText,
  reps,
  nudgeKg,
});

describe('readDraftOneRepMax', () => {
  // Requirements section 2: one form, your best set. 1 rep = tested, more = estimated.
  it.each<[string, OneRepMaxDraft, LiftKind, OneRepMax | null]>([
    ['nothing typed: no 1RM', EMPTY_DRAFT, barbell, null],
    ['140 × 1: tested', set('140', 1), barbell, { kg: 140, source: 'tested' }],
    ['100 × 5: 116.67 down', set('100', 5), barbell, { kg: 116.5, source: 'estimated' }],
    ['101 × 5: 117.83 down', set('101', 5), barbell, { kg: 117.5, source: 'estimated' }],
    ['a weight that would be refused', set('500', 1), barbell, null],
    ['Olympic 80 × 1: tested', set('80', 1), olympic, { kg: 80, source: 'tested' }],
    ['Olympic 70 × 3: singles only', set('70', 3), olympic, null],
    ['pull-up 0 × 1', set('0', 1), pullUp, { kg: 0, source: 'tested' }],
    ['pull-up 0 × 3 at 80 kg', set('0', 3), pullUp, { kg: 8, source: 'estimated' }],
    ['pull-up 5 × 3 at 80 kg', set('5', 3), pullUp, { kg: 13.5, source: 'estimated' }],
  ])('%s', (_, draft, lift, expected) => {
    expect(readDraftOneRepMax(draft, lift, 80)).toEqual(expected);
  });

  it('has no pull-up estimate until the bodyweight is typed; a single needs none', () => {
    expect(readDraftOneRepMax(set('0', 3), pullUp, null)).toBeNull();
    expect(readDraftOneRepMax(set('10', 1), pullUp, null)?.kg).toBe(10);
  });

  it('adds the nudge to the estimate', () => {
    expect(readDraftOneRepMax(set('100', 5, 0.5), barbell, 80)).toEqual({
      kg: 117,
      source: 'estimated',
    });
  });

  it('makes a nudged single estimated: 100 × 1 nudged to 101 was never lifted', () => {
    expect(readDraftOneRepMax(set('100', 1, 1), barbell, 80)).toEqual({
      kg: 101,
      source: 'estimated',
    });
  });

  it('keeps a nudged 1RM between the lightest load and 400 kg', () => {
    expect(readDraftOneRepMax(set('400', 8, 2.5), barbell, 80)?.kg).toBe(400);
    expect(readDraftOneRepMax(set('5', 3, -20), pullUp, 80)?.kg).toBe(0);
  });
});

describe('settleDraftText', () => {
  it('rounds the weight', () => {
    expect(settleDraftText(set('132.7', 1), 'barbell')).toEqual({
      draft: set('132.5', 1),
      error: null,
    });
  });

  it('empties a refused weight and says why, keeping the reps', () => {
    expect(settleDraftText(set('500', 1), 'barbell')).toEqual({
      draft: set('', 1),
      error: 'aboveMax',
    });
    expect(settleDraftText(set('10', 5), 'barbell')).toEqual({
      draft: set('', 5),
      error: 'belowLightestBar',
    });
  });
});

describe('isEmptyDraft', () => {
  it.each<[string, OneRepMaxDraft, boolean]>([
    ['an untouched sheet', EMPTY_DRAFT, true],
    ['a weight cleared to spaces', set('  ', 1), true],
    ['a typed weight', set('140', 1), false],
    ['a refused weight, still typed in', set('500', 1), false],
    ['a pull-up at bodyweight', set('0', 1), false],
  ])('%s → %s', (_, draft, expected) => {
    expect(isEmptyDraft(draft)).toBe(expected);
  });
});
