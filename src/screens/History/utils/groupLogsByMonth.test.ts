import { groupLogsByMonth } from './groupLogsByMonth';

const log = (id: string, date: string) => ({ id, date });

describe('groupLogsByMonth', () => {
  it('returns no months for no logs', () => {
    expect(groupLogsByMonth([])).toEqual([]);
  });

  it('keeps the newest-first order inside and across months', () => {
    const logs = [log('a', '2026-12-05'), log('b', '2026-12-01'), log('c', '2026-11-28')];
    expect(groupLogsByMonth(logs)).toEqual([
      { month: '2026-12', logs: [logs[0], logs[1]] },
      { month: '2026-11', logs: [logs[2]] },
    ]);
  });

  it('skips months without logs', () => {
    const logs = [log('a', '2026-12-05'), log('b', '2026-09-14')];
    expect(groupLogsByMonth(logs).map(({ month }) => month)).toEqual(['2026-12', '2026-09']);
  });

  it('keeps the same month of two years apart', () => {
    const logs = [log('a', '2026-12-05'), log('b', '2025-12-05')];
    expect(groupLogsByMonth(logs).map(({ month }) => month)).toEqual(['2026-12', '2025-12']);
  });
});
