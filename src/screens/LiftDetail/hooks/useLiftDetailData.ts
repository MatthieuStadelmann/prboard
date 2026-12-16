import { useAmrapWarning } from './useAmrapWarning';
import { useLastSessions } from './useLastSessions';
import { useLiftDetails } from './useLiftDetails';

/**
 * Everything Lift detail reads: the lift, its last sessions and the AMRAP warning, with
 * one `hasFailed` and one `retry` for the "Couldn't read" screen (any read failing fails
 * the screen; retry runs all three again).
 */
export const useLiftDetailData = (liftId: string) => {
  const liftRead = useLiftDetails(liftId);
  const logsRead = useLastSessions(liftId);
  const amrapRead = useAmrapWarning(liftId);

  return {
    lift: liftRead.lift,
    pickBar: liftRead.pickBar,
    logs: logsRead.logs,
    hasMoreLogs: logsRead.hasMore,
    amrapWarning: amrapRead.warning,
    dismissAmrap: amrapRead.dismiss,
    hasFailed: liftRead.hasFailed || logsRead.hasFailed || amrapRead.hasFailed,
    retry: () => {
      liftRead.retry();
      logsRead.retry();
      amrapRead.retry();
    },
  };
};
