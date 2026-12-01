import { removeFloatNoise, roundDownToHalfKilo } from './numbers';

describe('removeFloatNoise', () => {
  it.each([
    [121.50000000000003, 121.5],
    [0.1 + 0.2, 0.3],
    [113.4, 113.4],
  ])('%p → %p', (value, expected) => {
    expect(removeFloatNoise(value)).toBe(expected);
  });
});

describe('roundDownToHalfKilo', () => {
  it.each([
    [117.83, 117.5],
    [116.67, 116.5],
    [117.5, 117.5], // already on a half-kilo
    [99, 99],
    [98.99999999999999, 99], // float noise, not a real 98.99
    [93.33, 93],
    [0, 0],
  ])('%p → %p', (kg, expected) => {
    expect(roundDownToHalfKilo(kg)).toBe(expected);
  });
});
