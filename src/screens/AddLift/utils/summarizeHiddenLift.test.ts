import type { OneRepMaxEntry } from '@/db/oneRepMaxesRepository';
import { summarizeHiddenLift } from './summarizeHiddenLift';

const oneRepMax = (kg: number) => ({ kg }) as OneRepMaxEntry;

describe('summarizeHiddenLift (Add lift, section 7)', () => {
  it.each([
    ['a 1RM and sessions', oneRepMax(110), 9, '110 kg · 9 sessions'],
    ['one session', oneRepMax(110), 1, '110 kg · 1 session'],
    ['a 1RM, no session', oneRepMax(110), 0, '110 kg'],
    ['sessions, no 1RM', null, 3, '3 sessions'],
    ['a pull-up without a belt', oneRepMax(0), 4, '0 kg · 4 sessions'],
    ['nothing to bring back', null, 0, null],
  ] as const)('%s', (_, currentOneRepMax, logCount, expected) => {
    expect(summarizeHiddenLift({ currentOneRepMax, logCount })).toBe(expected);
  });
});
