import {
  buildAmrapOffer,
  capRepsForEstimate,
  findAmrapEstimateFloorKg,
  warnsOneRepMaxTooLow,
} from './amrap';

describe('warnsOneRepMaxTooLow', () => {
  // Requirements section 5, AMRAP warning cases.
  it.each([
    [140, 120, 6, false], // 144, +2.9 %
    [140, 120, 7, true], // 148, +5.7 %
    [140, 115, 7, false], // 141.5, +1.1 %
    [140, 115, 8, true], // 145.5, +3.9 %
    [140, 125, 5, true], // 145.5, +3.9 %
    [140, 120, 10, true], // read as 8: 152, +8.6 %
    [140, 105, 12, false], // read as 8: 133
    [140, 112.5, 10, false], // read as 8: 142.5, +1.8 %
    [118, 100, 6, false], // 120, +1.7 %
    [118, 100, 7, true], // 123, +4.2 %
  ])('1RM %p, AMRAP %p × %p → %p', (oneRepMaxKg, weightKg, reps, expected) => {
    expect(warnsOneRepMaxTooLow({ weightKg, reps }, oneRepMaxKg, 'barbell')).toBe(expected);
  });

  it('pull-ups: +0 × 12 never warns; +10 × 7 on a +10 1RM does', () => {
    expect(warnsOneRepMaxTooLow({ weightKg: 0, reps: 12 }, 0, 'bodyweight')).toBe(false);
    expect(warnsOneRepMaxTooLow({ weightKg: 10, reps: 7 }, 10, 'bodyweight')).toBe(true);
  });
});

describe('capRepsForEstimate', () => {
  it('counts 9 reps or more as 8, and leaves fewer alone', () => {
    expect(capRepsForEstimate({ weightKg: 120, reps: 10 })).toEqual({ weightKg: 120, reps: 8 });
    expect(capRepsForEstimate({ weightKg: 120, reps: 6 })).toEqual({ weightKg: 120, reps: 6 });
  });
});

describe('buildAmrapOffer', () => {
  // Requirements section 5, "when the AMRAP sheet comes up" (1RM 140).
  it.each([
    [120, 8, { estimateKg: 152, isRepsCapped: false }],
    [120, 10, { estimateKg: 152, isRepsCapped: true }], // "Counted as 8 reps"
    [120, 7, { estimateKg: 148, isRepsCapped: false }],
  ])('AMRAP %p × %p on 140 → %p', (weightKg, reps, expected) => {
    expect(buildAmrapOffer({ weightKg, reps }, 140, 'barbell')).toEqual({
      set: { weightKg, reps },
      currentKg: 140,
      ...expected,
    });
  });

  it('an AMRAP that fits the 1RM (120 × 6 → 144, +2.9 %) offers nothing', () => {
    expect(buildAmrapOffer({ weightKg: 120, reps: 6 }, 140, 'barbell')).toBeNull();
  });

  it('weighted pull-ups estimate on the belt: +10 × 7 on +10 → 12', () => {
    expect(buildAmrapOffer({ weightKg: 10, reps: 7 }, 10, 'bodyweight')).toMatchObject({
      estimateKg: 12,
    });
    expect(buildAmrapOffer({ weightKg: 0, reps: 12 }, 0, 'bodyweight')).toBeNull();
  });
});

describe('findAmrapEstimateFloorKg', () => {
  it('one 0.5 step above the 1RM, never past 400', () => {
    expect(findAmrapEstimateFloorKg(140)).toBe(140.5);
    expect(findAmrapEstimateFloorKg(400)).toBe(400);
  });
});
