import type { Equipment } from '@/domain/lifts';
import type { OneRepMax } from '@/domain/oneRepMax';
import {
  draftFromAmrap,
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
  it.each<[string, OneRepMaxDraft, Equipment, OneRepMax | null]>([
    ['nothing typed: no 1RM', EMPTY_DRAFT, 'barbell', null],
    ['140 × 1: tested', set('140', 1), 'barbell', { kg: 140, source: 'tested' }],
    ['100 × 5: 116.67 down', set('100', 5), 'barbell', { kg: 116.5, source: 'estimated' }],
    ['101 × 5: 117.83 down', set('101', 5), 'barbell', { kg: 117.5, source: 'estimated' }],
    ['a weight that would be refused', set('500', 1), 'barbell', null],
    ['pull-up 0 × 1 (use bodyweight)', set('0', 1), 'bodyweight', { kg: 0, source: 'tested' }],
    ['pull-up 0 × 3: estimates 0', set('0', 3), 'bodyweight', { kg: 0, source: 'estimated' }],
    ['pull-up 5 × 3: belt only', set('5', 3), 'bodyweight', { kg: 5.5, source: 'estimated' }],
  ])('%s', (_, draft, equipment, expected) => {
    expect(readDraftOneRepMax(draft, equipment)).toEqual(expected);
  });

  it('adds the nudge to the estimate', () => {
    expect(readDraftOneRepMax(set('100', 5, 0.5), 'barbell')).toEqual({
      kg: 117,
      source: 'estimated',
    });
  });

  it('makes a nudged single estimated: 100 × 1 nudged to 101 was never lifted', () => {
    expect(readDraftOneRepMax(set('100', 1, 1), 'barbell')).toEqual({
      kg: 101,
      source: 'estimated',
    });
  });

  it('keeps a nudged 1RM between the lightest load and 400 kg', () => {
    expect(readDraftOneRepMax(set('400', 8, 2.5), 'barbell')?.kg).toBe(400);
    expect(readDraftOneRepMax(set('0', 8, -0.5), 'bodyweight')?.kg).toBe(0);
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

describe('draftFromAmrap', () => {
  it("the AMRAP warning's Change: 120 × 10 filled as 120 × 8 → 152 estimated", () => {
    const draft = draftFromAmrap({ weightKg: 120, reps: 10 });
    expect(draft).toEqual(set('120', 8));
    expect(readDraftOneRepMax(draft, 'barbell')).toEqual({ kg: 152, source: 'estimated' });
  });
});
