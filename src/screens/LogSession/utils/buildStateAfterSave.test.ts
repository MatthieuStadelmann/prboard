import { buildStateAfterSave } from './buildStateAfterSave';

const lifts = { key: 'lifts', name: 'Lifts' };
const liftDetail = { key: 'detail', name: 'LiftDetail', params: { liftId: 'squat' } };
const logSession = { key: 'log', name: 'LogSession', params: { liftId: 'squat' } };
const stack = (...routes: { key: string; name: string; params?: object }[]) => ({
  routes,
  index: routes.length - 1,
  stale: false as const,
});

describe('buildStateAfterSave', () => {
  it('closes Log session onto Lift detail, with the saved log', () => {
    expect(buildStateAfterSave(stack(lifts, liftDetail, logSession), 'log-1')).toEqual({
      routes: [lifts, { ...liftDetail, params: { liftId: 'squat', savedLogId: 'log-1' } }],
      index: 1,
      stale: false,
    });
  });

  it('opens a sheet over Lift detail', () => {
    const sheet = { key: 'pr-log-1', name: 'PrOffer', params: { liftKey: 'backSquat' } };
    const after = buildStateAfterSave(stack(lifts, liftDetail, logSession), 'log-1', sheet);
    expect(after.routes.map(({ name }) => name)).toEqual(['Lifts', 'LiftDetail', 'PrOffer']);
    expect(after.routes[1].params).toEqual({ liftId: 'squat', savedLogId: 'log-1' });
    expect(after.index).toBe(2);
  });

  it('keeps Lift detail its key, so the stack pops back to it instead of opening a new one', () => {
    const after = buildStateAfterSave(stack(lifts, liftDetail, logSession), 'log-1');
    expect(after.routes[1].key).toBe('detail');
  });

  it('replaces the id of an earlier save', () => {
    const saved = { ...liftDetail, params: { liftId: 'squat', savedLogId: 'log-0' } };
    const after = buildStateAfterSave(stack(lifts, saved, logSession), 'log-1');
    expect(after.routes[1].params).toEqual({ liftId: 'squat', savedLogId: 'log-1' });
  });

  it('without a Lift detail below, only closes Log session', () => {
    expect(buildStateAfterSave(stack(lifts, logSession), 'log-1')).toEqual(stack(lifts));
  });
});
