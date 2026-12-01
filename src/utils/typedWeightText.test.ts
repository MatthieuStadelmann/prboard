import { settleTypedText } from './typedWeightText';

describe('settleTypedText', () => {
  it.each([
    ['132.7', 'barbell', { text: '132.5', error: null }],
    ['132,75', 'barbell', { text: '132.5', error: null }],
    ['', 'barbell', { text: '', error: null }],
    ['500', 'barbell', { text: '', error: 'aboveMax' }],
    ['10', 'barbell', { text: '', error: 'belowLightestBar' }],
    ['0', 'bodyweight', { text: '0', error: null }],
    ['abc', 'barbell', { text: '', error: 'notANumber' }],
  ] as const)('%p (%s) → %p', (text, equipment, expected) => {
    expect(settleTypedText(text, equipment)).toEqual(expected);
  });
});
