import type { OneRepMaxEntry } from '@/db/oneRepMaxesRepository';
import { summarizeHiddenLift } from './summarizeHiddenLift';

const oneRepMax = (kg: number) => ({ kg }) as OneRepMaxEntry;

describe('summarizeHiddenLift (Add lift, section 7)', () => {
  it.each([
    ['a 1RM and sessions', oneRepMax(110), 'barbell', 9, '110 kg · 9 sessions'],
    ['one session', oneRepMax(110), 'barbell', 1, '110 kg · 1 session'],
    ['a 1RM, no session', oneRepMax(110), 'barbell', 0, '110 kg'],
    ['sessions, no 1RM', null, 'barbell', 3, '3 sessions'],
    ['a pull-up on bodyweight', oneRepMax(0), 'bodyweight', 4, 'Bodyweight · 4 sessions'],
    ['nothing to bring back', null, 'barbell', 0, null],
  ] as const)('%s', (_, currentOneRepMax, equipment, logCount, expected) => {
    expect(summarizeHiddenLift({ currentOneRepMax, equipment, logCount })).toBe(expected);
  });
});
