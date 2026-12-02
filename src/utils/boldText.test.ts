import { resolveBoldTextWeight } from './boldText';

describe('resolveBoldTextWeight', () => {
  it('keeps every weight when Bold Text is off', () => {
    expect(resolveBoldTextWeight('regular', false)).toBe('regular');
    expect(resolveBoldTextWeight('semibold', false)).toBe('semibold');
  });

  it('loads the next heavier weight when Bold Text is on', () => {
    expect(resolveBoldTextWeight('regular', true)).toBe('medium');
    expect(resolveBoldTextWeight('medium', true)).toBe('semibold');
    expect(resolveBoldTextWeight('semibold', true)).toBe('bold');
  });

  it('keeps bold, the heaviest weight there is', () => {
    expect(resolveBoldTextWeight('bold', true)).toBe('bold');
  });
});
