import { resolveBoldTextWeight } from './boldText';

describe('resolveBoldTextWeight', () => {
  it('keeps every weight when Bold Text is off', () => {
    expect(resolveBoldTextWeight('regular', false)).toBe('regular');
    expect(resolveBoldTextWeight('medium', false)).toBe('medium');
  });

  it('loads the next heavier weight when Bold Text is on', () => {
    expect(resolveBoldTextWeight('regular', true)).toBe('medium');
    expect(resolveBoldTextWeight('medium', true)).toBe('bold');
  });

  it('keeps bold, the heaviest weight there is', () => {
    expect(resolveBoldTextWeight('bold', true)).toBe('bold');
  });
});
