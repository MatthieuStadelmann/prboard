import { stepWithinBounds } from './stepWithinBounds';

describe('stepWithinBounds', () => {
  it.each([
    [5, 1, 6],
    [5, -1, 4],
    [1, -1.25, 0], // less than a step left
    [0.5, -1.25, 0],
    [0, -1.25, 0],
    [399.5, 1.25, 400],
    [400, 1.25, 400],
  ])('%p stepped by %p → %p', (value, delta, expected) => {
    expect(stepWithinBounds(value, delta, { min: 0, max: 400 })).toBe(expected);
  });
});
