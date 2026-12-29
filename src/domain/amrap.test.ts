import { buildAmrapOffer, findAmrapEstimateFloorKg, warnsOneRepMaxTooLow } from './amrap';
import { barbell, olympic, pullUp } from './testing/liftKinds';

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
    expect(warnsOneRepMaxTooLow({ weightKg, reps }, oneRepMaxKg, barbell, null)).toBe(expected);
  });

  it.each([
    [20, 0, 12, 80, false], // read as 8: +21, 101 of 100 kg
    [20, 16, 2, 80, false], // +22, 102 of 100
    [20, 5, 8, 80, true], // +27.5, 107.5 of 100
    [10, 10, 7, null, false], // bodyweight not known: no estimate, no warning
  ])(
    'pull-ups: 1RM +%p, AMRAP +%p × %p at %p kg → %p',
    (kg, weightKg, reps, bodyweight, expected) => {
      expect(warnsOneRepMaxTooLow({ weightKg, reps }, kg, pullUp, bodyweight)).toBe(expected);
    },
  );
});

describe('buildAmrapOffer', () => {
  // Requirements section 5, "when the AMRAP sheet comes up" (1RM 140).
  it.each([
    [120, 8, { estimateKg: 152 }],
    [120, 10, { estimateKg: 152 }],
    [120, 7, { estimateKg: 148 }],
  ])('AMRAP %p × %p on 140 → %p', (weightKg, reps, expected) => {
    expect(buildAmrapOffer({ weightKg, reps }, 140, barbell, null)).toEqual({
      set: { weightKg, reps },
      currentKg: 140,
      ...expected,
    });
  });

  it('an AMRAP that fits the 1RM (120 × 6 → 144, +2.9 %) offers nothing', () => {
    expect(buildAmrapOffer({ weightKg: 120, reps: 6 }, 140, barbell, null)).toBeNull();
  });

  it('pull-ups estimate on bodyweight + belt: +0 × 12 (as 8) on +10 at 80 kg → 21', () => {
    expect(buildAmrapOffer({ weightKg: 0, reps: 12 }, 10, pullUp, 80)).toEqual({
      set: { weightKg: 0, reps: 12 },
      estimateKg: 21,
      currentKg: 10,
    });
    expect(buildAmrapOffer({ weightKg: 0, reps: 12 }, 10, pullUp, null)).toBeNull();
  });
});

describe('an AMRAP on an Olympic lift', () => {
  it('never warns: 80 × 8 on 90 would be 101 on a squat', () => {
    const amrap = { weightKg: 80, reps: 8 };
    expect(buildAmrapOffer(amrap, 90, barbell, null)?.estimateKg).toBe(101);
    expect(warnsOneRepMaxTooLow(amrap, 90, olympic, null)).toBe(false);
    expect(buildAmrapOffer(amrap, 90, olympic, null)).toBeNull();
  });
});

describe('findAmrapEstimateFloorKg', () => {
  it('one 0.5 step above the 1RM, never past 400', () => {
    expect(findAmrapEstimateFloorKg(140)).toBe(140.5);
    expect(findAmrapEstimateFloorKg(400)).toBe(400);
  });
});
