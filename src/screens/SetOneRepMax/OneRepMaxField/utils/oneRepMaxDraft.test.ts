import {
  BODYWEIGHT_DRAFT,
  EMPTY_DRAFT,
  estimateDraftFromAmrap,
  isEmptyDraft,
  NEW_ESTIMATE_DRAFT,
  OneRepMaxDraft,
  readDraftOneRepMax,
  settleDraftText,
} from './oneRepMaxDraft';

const estimate = (weightText: string, reps: number, nudgeKg = 0): OneRepMaxDraft => ({
  ...NEW_ESTIMATE_DRAFT,
  weightText,
  reps,
  nudgeKg,
});

describe('readDraftOneRepMax', () => {
  it('skips the lift when the field is empty (section 6)', () => {
    expect(readDraftOneRepMax(EMPTY_DRAFT, 'barbell')).toBeNull();
  });

  it('saves the pull-up Bodyweight shortcut as a tested +0', () => {
    expect(readDraftOneRepMax(BODYWEIGHT_DRAFT, 'bodyweight')).toEqual({
      kg: 0,
      source: 'tested',
    });
  });

  it('saves a typed 1RM as tested', () => {
    expect(readDraftOneRepMax({ mode: 'typed', text: '140' }, 'barbell')).toEqual({
      kg: 140,
      source: 'tested',
    });
  });

  it('skips a typed weight that would be refused', () => {
    expect(readDraftOneRepMax({ mode: 'typed', text: '500' }, 'barbell')).toBeNull();
  });

  it('estimates from the set, rounded down (101 × 5 → 117.5)', () => {
    expect(readDraftOneRepMax(estimate('101', 5), 'barbell')).toEqual({
      kg: 117.5,
      source: 'estimated',
    });
  });

  it('counts a single as tested', () => {
    expect(readDraftOneRepMax(estimate('100', 1), 'barbell')).toEqual({
      kg: 100,
      source: 'tested',
    });
  });

  it('has no 1RM until the set weight is filled', () => {
    expect(readDraftOneRepMax(estimate('', 5), 'barbell')).toBeNull();
  });

  it('makes a nudged single estimated: 100 × 1 nudged to 101 was never lifted', () => {
    expect(readDraftOneRepMax(estimate('100', 1, 1), 'barbell')).toEqual({
      kg: 101,
      source: 'estimated',
    });
  });

  it('adds the nudge to the estimate', () => {
    expect(readDraftOneRepMax(estimate('101', 5, 1), 'barbell')?.kg).toBe(118.5);
  });

  it('keeps a nudged estimate between the lightest load and 400 kg', () => {
    expect(readDraftOneRepMax(estimate('400', 8, 2.5), 'barbell')?.kg).toBe(400);
    expect(readDraftOneRepMax(estimate('0', 8, -0.5), 'bodyweight')?.kg).toBe(0);
  });
});

describe('settleDraftText', () => {
  it('rounds the typed 1RM', () => {
    expect(settleDraftText({ mode: 'typed', text: '132.7' }, 'barbell')).toEqual({
      draft: { mode: 'typed', text: '132.5' },
      error: null,
    });
  });

  it('empties a refused 1RM and says why', () => {
    expect(settleDraftText({ mode: 'typed', text: '500' }, 'barbell')).toEqual({
      draft: { mode: 'typed', text: '' },
      error: 'aboveMax',
    });
  });

  it("settles the set's weight in estimate mode", () => {
    expect(settleDraftText(estimate('10', 5), 'barbell')).toEqual({
      draft: estimate('', 5),
      error: 'belowLightestBar',
    });
  });
});

describe('isEmptyDraft', () => {
  it.each<[string, OneRepMaxDraft, boolean]>([
    ['an untouched field', EMPTY_DRAFT, true],
    ['a field cleared to spaces', { mode: 'typed', text: '  ' }, true],
    ['a typed 1RM', { mode: 'typed', text: '140' }, false],
    ['a refused 1RM, still typed in', { mode: 'typed', text: '500' }, false],
    ['a pull-up at bodyweight', { mode: 'typed', text: '0' }, false],
    ['an estimate without its set weight', estimate('', 5), true],
    ['an estimate with its set weight', estimate('100', 5), false],
  ])('%s → %s', (_, draft, expected) => {
    expect(isEmptyDraft(draft)).toBe(expected);
  });
});

describe('estimateDraftFromAmrap', () => {
  it("the AMRAP warning's Change: 120 × 8 → 152 estimated, 120 × 10 filled as 8", () => {
    const draft = estimateDraftFromAmrap({ weightKg: 120, reps: 10 });
    expect(draft).toEqual(estimate('120', 8));
    expect(readDraftOneRepMax(draft, 'barbell')).toEqual({ kg: 152, source: 'estimated' });
  });
});
