import type { StaticScreenProps } from '@react-navigation/native';
import type { LiftKey } from '@/domain/lifts';
import { strings } from '@/strings';
import { useSetOneRepMax } from './hooks/useSetOneRepMax';
import { SetOneRepMaxView } from './SetOneRepMaxView';

/**
 * A bottom sheet over Lift detail: the empty state's "Set 1RM", or "Change". No Cancel:
 * the scrim and the swipe down close it.
 */
export const SetOneRepMaxScreen = ({
  route,
}: StaticScreenProps<{ liftId: string; liftKey: LiftKey }>) => {
  const { liftId, liftKey } = route.params;
  const { drafts, canSave, confirm } = useSetOneRepMax(liftId, liftKey);
  const [row] = drafts.rows;

  return (
    <SetOneRepMaxView
      liftName={strings.lifts.names[liftKey]}
      row={row}
      canSave={canSave}
      onChangeText={(text) => drafts.changeText(liftKey, text)}
      onSettleText={() => drafts.settleText(liftKey)}
      onFillBodyweight={() => drafts.fillBodyweight(liftKey)}
      onChangeReps={(reps) => drafts.changeReps(liftKey, reps)}
      onNudgeEstimate={(kg) => drafts.nudgeEstimate(liftKey, kg)}
      onSave={confirm}
    />
  );
};
