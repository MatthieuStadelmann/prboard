import type { SavedLog } from '@/services/logService';
import { buildSheetAfterSave } from './buildSheetAfterSave';

const log = {
  id: 'log-1',
  liftId: 'squat',
  date: '2026-12-18',
  note: 'felt fast',
  percent: 85,
  sets: [{ weightKg: 120, reps: 8, isAmrap: true }],
};
const lift = { key: 'backSquat', equipment: 'barbell', chosenBarKg: 20 } as const;
const prOffer = {
  kind: 'newOneRepMax',
  oneRepMax: { kg: 145, source: 'tested' },
} as const satisfies SavedLog['prOffer'];
const amrapOffer = {
  set: { weightKg: 120, reps: 8, isAmrap: true },
  estimateKg: 152,
  currentKg: 140,
};
const saved = (offers: Partial<SavedLog>): SavedLog => ({
  log,
  prOffer: null,
  amrapOffer: null,
  comparedOneRepMaxKg: 140,
  ...offers,
});

describe('buildSheetAfterSave', () => {
  it('opens the PR sheet with the lift and the 1RM it beat', () => {
    expect(buildSheetAfterSave(saved({ prOffer }), lift, 1000)).toEqual({
      key: 'PrOffer-log-1-1000',
      name: 'PrOffer',
      params: {
        log: { id: 'log-1', liftId: 'squat', date: '2026-12-18' },
        offer: prOffer,
        liftKey: 'backSquat',
        equipment: 'barbell',
        chosenBarKg: 20,
        previousKg: 140,
      },
    });
  });

  it('opens the AMRAP sheet when there is no PR', () => {
    expect(buildSheetAfterSave(saved({ amrapOffer }), lift, 1000)).toEqual({
      key: 'AmrapOffer-log-1-1000',
      name: 'AmrapOffer',
      params: {
        log: { id: 'log-1', liftId: 'squat', date: '2026-12-18' },
        offer: amrapOffer,
        liftKey: 'backSquat',
        equipment: 'barbell',
      },
    });
  });

  it('the PR wins over the AMRAP: one sheet per save', () => {
    expect(buildSheetAfterSave(saved({ prOffer, amrapOffer }), lift, 1000)?.name).toBe('PrOffer');
  });

  it('opens no sheet without an offer', () => {
    expect(buildSheetAfterSave(saved({}), lift, 1000)).toBeUndefined();
  });

  it('gives each save its own key', () => {
    expect(buildSheetAfterSave(saved({ prOffer }), lift, 2000)?.key).toBe('PrOffer-log-1-2000');
  });
});
