import type { Equipment, LiftKey } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { roundToStep } from '@/domain/loads';

/** Where each lift starts: a typed tested 1RM, ten weeks back. */
export const TEST_START_ONE_REP_MAX_KG: Record<LiftKey, number> = {
  backSquat: 120,
  frontSquat: 95,
  strictPress: 55,
  benchPress: 80,
  deadlift: 150,
  strictPullUp: 10,
  pushPress: 70,
  thruster: 70,
  overheadSquat: 65,
  snatch: 60,
  powerSnatch: 55,
  clean: 85,
  powerClean: 80,
  cleanAndJerk: 80,
  jerk: 85,
};

/** The lifter of the test data, for the pull-ups. */
export const TEST_BODYWEIGHT_KG = 80;

export const TEST_WEEKS = 10;

type PlannedSet = { percent: number; reps: number; isAmrap?: boolean };
type PlannedSession = { percent: number | null; sets: PlannedSet[]; note: string };

const repeat = (count: number, set: PlannedSet): PlannedSet[] =>
  Array.from({ length: count }, () => set);

/**
 * A four-week cycle, as a box programs it: volume, heavy triples ending on an AMRAP,
 * work up to a single (above 100 %: a PR), then a light week.
 */
const CYCLE: PlannedSession[] = [
  { percent: 75, sets: repeat(5, { percent: 75, reps: 5 }), note: '' },
  {
    percent: 85,
    sets: [...repeat(2, { percent: 85, reps: 3 }), { percent: 85, reps: 5, isAmrap: true }],
    note: 'Last set AMRAP, felt solid.',
  },
  {
    percent: null,
    sets: [
      { percent: 85, reps: 3 },
      { percent: 92, reps: 2 },
      { percent: 97, reps: 1 },
      { percent: 102, reps: 1 },
    ],
    note: 'Worked up to a heavy single.',
  },
  { percent: 70, sets: repeat(4, { percent: 70, reps: 6 }), note: '' },
];

/** The sessions of the test data, oldest first: one a week, `daysAgo` from today. */
export const planTestSessions = (liftIndex: number): (PlannedSession & { daysAgo: number })[] =>
  Array.from({ length: TEST_WEEKS }, (_, week) => ({
    ...CYCLE[(week + liftIndex) % CYCLE.length],
    daysAgo: (TEST_WEEKS - 1 - week) * 7 + (liftIndex % 6),
  }));

/** A planned session's sets in kilos, from the 1RM it's lifted on: 2.5 kg steps; on
 * the belt 0.5, from bodyweight + belt. */
export const buildTestSets = (
  sets: PlannedSet[],
  oneRepMaxKg: number,
  equipment: Equipment,
): LoggedSet[] =>
  sets.map(({ percent, reps, isAmrap = false }) => ({
    weightKg:
      equipment === 'barbell'
        ? roundToStep((oneRepMaxKg * percent) / 100, 2.5)
        : Math.max(
            roundToStep(
              ((oneRepMaxKg + TEST_BODYWEIGHT_KG) * percent) / 100 - TEST_BODYWEIGHT_KG,
              0.5,
            ),
            0,
          ),
    reps,
    isAmrap,
  }));
