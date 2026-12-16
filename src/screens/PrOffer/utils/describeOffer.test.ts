import { describeOffer } from './describeOffer';

const barbell = { equipment: 'barbell' as const, previousKg: null };

describe('describeOffer', () => {
  it('names the set a first 1RM comes from, and how it is saved', () => {
    const described = describeOffer({
      ...barbell,
      offer: {
        kind: 'firstOneRepMax',
        oneRepMax: { kg: 116, source: 'estimated' },
        fromSet: { weightKg: 100, reps: 5, isAmrap: false },
      },
    });
    expect(described).toEqual({
      kg: 116,
      eyebrow: 'First 1RM',
      body: 'Estimated from 100 × 5. Save it to see your weights for every percentage.',
      cta: 'Save as estimated 1RM',
    });
  });

  it('gives the old 1RM for a new one, and no sentence without it', () => {
    const offer = {
      kind: 'newOneRepMax' as const,
      oneRepMax: { kg: 145, source: 'tested' as const },
    };
    expect(describeOffer({ ...barbell, previousKg: 140, offer })).toMatchObject({
      kg: 145,
      eyebrow: 'New PR',
      body: 'Your 1RM was 140 kg.',
      cta: 'Update 1RM',
    });
    expect(describeOffer({ ...barbell, offer }).body).toBe('');
  });

  it('calls a first heaviest single that hits the estimate a first tested 1RM', () => {
    const described = describeOffer({
      ...barbell,
      offer: {
        kind: 'heaviestSingle',
        oneRepMax: { kg: 120, source: 'tested' },
        previousSingleKg: null,
        estimatedKg: 120,
      },
    });
    expect(described).toEqual({
      kg: 120,
      eyebrow: 'First tested 1RM',
      body: 'Your first real single. You hit your estimate. Saving it marks your 1RM as tested.',
      cta: 'Save as tested 1RM',
    });
  });

  it('says when a later single stays under a higher estimate', () => {
    const described = describeOffer({
      ...barbell,
      offer: {
        kind: 'heaviestSingle',
        oneRepMax: { kg: 115, source: 'tested' },
        previousSingleKg: 110,
        estimatedKg: 120,
      },
    });
    expect(described.eyebrow).toBe('New PR');
    expect(described.body).toBe(
      'Heavier than your 110 kg single. Your estimate is higher: 120 kg. Saving it sets your percentages from 115 kg.',
    );
  });
});
