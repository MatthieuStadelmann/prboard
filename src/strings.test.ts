import { strings } from './strings';

describe('the Lifts list badge (section 7, N3)', () => {
  const { newRecord } = strings.lifts.list;

  it.each([
    ['a PR', 1, '145', 'New PR 145'],
    ['a rep record', 3, '125', 'New 3RM 125'],
  ])('says it is new: %s', (_, reps, load, expected) => {
    expect(newRecord(reps, load)).toBe(expected);
  });
});
