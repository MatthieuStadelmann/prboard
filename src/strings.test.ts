import { strings } from './strings';

describe('the Lifts list badge (section 7, N3)', () => {
  const { newRecord } = strings.lifts.list;

  it.each([
    ['a PR', 1, 'New PR'],
    ['a rep record', 3, 'New 3RM'],
  ])('says it is new, without the weight: %s', (_, reps, expected) => {
    expect(newRecord(reps)).toBe(expected);
  });

  it('gives VoiceOver the weight the pill leaves out', () => {
    expect(strings.lifts.list.newRecordLabel(3, '125 kg')).toBe('New 3-rep record, 125 kg');
  });
});
