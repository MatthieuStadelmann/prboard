import { useLiftDetails } from './useLiftDetails';
import { useLiftSessions } from './useLiftSessions';

/**
 * Everything Lift detail reads: the lift and its sessions, with one `hasFailed` and one
 * `retry` for the "Couldn't read" screen (either read failing fails the screen; retry
 * runs both again).
 */
export const useLiftDetailReads = (liftId: string) => {
  const liftRead = useLiftDetails(liftId);
  const sessionsRead = useLiftSessions(liftId);

  return {
    lift: liftRead.lift,
    pickBar: liftRead.pickBar,
    months: sessionsRead.months,
    logCount: sessionsRead.logCount,
    hasFailed: liftRead.hasFailed || sessionsRead.hasFailed,
    retry: () => {
      liftRead.retry();
      sessionsRead.retry();
    },
  };
};
