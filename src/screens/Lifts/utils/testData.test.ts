import { buildTestSets, planTestSessions, TEST_WEEKS } from './testData';

describe('planTestSessions', () => {
  it('plans one session a week, oldest first, the newest within this week', () => {
    const sessions = planTestSessions(2);
    expect(sessions).toHaveLength(TEST_WEEKS);
    expect(sessions.map((s) => s.daysAgo)).toEqual([65, 58, 51, 44, 37, 30, 23, 16, 9, 2]);
  });

  it('includes a single above the 1RM, so the data has PRs', () => {
    const sets = planTestSessions(0).flatMap((s) => s.sets);
    expect(sets.some((set) => set.reps === 1 && set.percent > 100)).toBe(true);
  });
});

describe('buildTestSets', () => {
  it('rounds to 2.5 kg on a bar and 0.5 kg on the belt', () => {
    expect(buildTestSets([{ percent: 85, reps: 3 }], 140, 'barbell')).toEqual([
      { weightKg: 120, reps: 3, isAmrap: false },
    ]);
    expect(buildTestSets([{ percent: 85, reps: 3, isAmrap: true }], 13, 'bodyweight')).toEqual([
      { weightKg: 11, reps: 3, isAmrap: true },
    ]);
  });
});
