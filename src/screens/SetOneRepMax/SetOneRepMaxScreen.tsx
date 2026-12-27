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
}: StaticScreenProps<{
  liftId: string;
  liftKey: LiftKey;
  /** What the lifter weighs, to start the pull-ups' field with; `null` = not known. */
  bodyweightKg: number | null;
}>) => {
  const { liftId, liftKey, bodyweightKg } = route.params;
  const { drafts, bodyweight, canSave, confirm } = useSetOneRepMax(liftId, liftKey, bodyweightKg);
  const [row] = drafts.rows;

  return (
    <SetOneRepMaxView
      liftName={strings.lifts.names[liftKey]}
      row={row}
      bodyweight={bodyweight}
      canSave={canSave}
      onChangeText={(text) => drafts.changeText(liftKey, text)}
      onSettleText={() => drafts.settleText(liftKey)}
      onChangeReps={(reps) => drafts.changeReps(liftKey, reps)}
      onNudgeEstimate={(kg) => drafts.nudgeEstimate(liftKey, kg)}
      onSave={confirm}
    />
  );
};
