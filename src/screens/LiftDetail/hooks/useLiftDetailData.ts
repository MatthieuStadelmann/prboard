import { useLastSessions } from './useLastSessions';
import { useLiftDetails } from './useLiftDetails';

/**
 * Everything Lift detail reads: the lift and its last sessions, with one `hasFailed` and
 * one `retry` for the "Couldn't read" screen (either read failing fails the screen; retry
 * runs both again).
 */
export const useLiftDetailData = (liftId: string) => {
  const liftRead = useLiftDetails(liftId);
  const logsRead = useLastSessions(liftId);

  return {
    lift: liftRead.lift,
    pickBar: liftRead.pickBar,
    logs: logsRead.logs,
    hasMoreLogs: logsRead.hasMore,
    hasFailed: liftRead.hasFailed || logsRead.hasFailed,
    retry: () => {
      liftRead.retry();
      logsRead.retry();
    },
  };
};
