import { readFillKgChange } from './fillWeight';

describe('readFillKgChange', () => {
  it('applies a typed weight, rounded like a load', () => {
    expect(readFillKgChange('140', 'barbell', 20)).toBe(140);
    expect(readFillKgChange('132.7', 'barbell', 20)).toBe(132.5);
  });

  it('leaves the sets alone when the weight is the one already there', () => {
    expect(readFillKgChange('100', 'barbell', 100)).toBeNull();
    expect(readFillKgChange('100.2', 'barbell', 100)).toBeNull();
  });

  it('leaves the sets alone while the text is not a weight yet', () => {
    expect(readFillKgChange('', 'barbell', 100)).toBeNull();
    expect(readFillKgChange('1', 'barbell', 100)).toBeNull();
    expect(readFillKgChange('500', 'barbell', 100)).toBeNull();
    expect(readFillKgChange('.', 'barbell', 100)).toBeNull();
  });

  it('takes 0 on pull-ups (bodyweight)', () => {
    expect(readFillKgChange('0', 'bodyweight', 10)).toBe(0);
  });
});
