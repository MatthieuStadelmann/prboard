import { buildBeltTable } from './beltTable';
import { buildPercentTable } from './percentTable';
import { chooseWeightsTable } from './weightsTable';

describe('chooseWeightsTable', () => {
  const barbell = { equipment: 'barbell', chosenBarKg: null } as const;
  const pullUp = { equipment: 'bodyweight', chosenBarKg: null } as const;

  it.each([barbell, pullUp])('needs a 1RM first: $equipment', (lift) => {
    expect(chooseWeightsTable({ ...lift, oneRepMaxKg: null, bodyweightKg: null })).toEqual({
      kind: 'needsOneRepMax',
    });
  });

  it.each([null, 80])('a barbell has its % table at bodyweight %p', (bodyweightKg) => {
    expect(chooseWeightsTable({ ...barbell, oneRepMaxKg: 140, bodyweightKg })).toEqual({
      kind: 'percentTable',
      rows: buildPercentTable({ oneRepMaxKg: 140, barKg: 20 }),
    });
  });

  it('loads the bar picked for the lift', () => {
    expect(
      chooseWeightsTable({ ...barbell, chosenBarKg: 15, oneRepMaxKg: 140, bodyweightKg: null }),
    ).toEqual({
      kind: 'percentTable',
      rows: buildPercentTable({ oneRepMaxKg: 140, barKg: 15 }),
    });
  });

  it.each([0, 5, 50])('pull-ups at +%p need a bodyweight', (oneRepMaxKg) => {
    expect(chooseWeightsTable({ ...pullUp, oneRepMaxKg, bodyweightKg: null })).toEqual({
      kind: 'needsBodyweight',
    });
  });

  it.each([0, 5, 20])('pull-ups at +%p and 80 kg get the belt table', (oneRepMaxKg) => {
    expect(chooseWeightsTable({ ...pullUp, oneRepMaxKg, bodyweightKg: 80 })).toEqual({
      kind: 'beltTable',
      rows: buildBeltTable({ oneRepMaxKg, bodyweightKg: 80 }),
    });
  });

  it.each([21, 50])('pull-ups at +%p and 80 kg get the %% table', (oneRepMaxKg) => {
    expect(chooseWeightsTable({ ...pullUp, oneRepMaxKg, bodyweightKg: 80 })).toEqual({
      kind: 'percentTable',
      rows: buildPercentTable({ oneRepMaxKg, bodyweightKg: 80 }),
    });
  });
});
