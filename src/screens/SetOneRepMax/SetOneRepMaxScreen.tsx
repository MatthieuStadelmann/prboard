import type { StaticScreenProps } from '@react-navigation/native';
import { Keyboard, Pressable, StyleSheet, Text } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { LiftKey } from '@/domain/lifts';
import type { WeightAndReps } from '@/domain/logs';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { useSetOneRepMax } from './hooks/useSetOneRepMax';
import { OneRepMaxField } from './OneRepMaxField';

const copy = strings.setOneRepMax;

/**
 * A bottom sheet over Lift detail: the empty state's "Set 1RM", or "Change". The 1RM is
 * your best set: a single is the 1RM, more reps estimate it. The AMRAP warning's Change
 * passes `amrap`: the sheet opens filled with it. No Cancel: the scrim and the swipe down close it.
 * Tapping the sheet outside the field closes the number pad (it has no Done key).
 */
export const SetOneRepMaxScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  liftKey: LiftKey;
  amrap?: WeightAndReps;
}>) => {
  const { liftId, liftKey, amrap } = route.params;
  const { drafts, canSave, confirm } = useSetOneRepMax(liftId, liftKey, amrap);
  const [row] = drafts.rows;

  return (
    <Pressable style={styles.sheet} onPress={Keyboard.dismiss} accessible={false}>
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {copy.title}
      </Text>
      <OneRepMaxField
        row={row}
        name={strings.lifts.names[liftKey]}
        onChangeText={(text) => drafts.changeText(liftKey, text)}
        onSettleText={() => drafts.settleText(liftKey)}
        onFillBodyweight={() => drafts.fillBodyweight(liftKey)}
        onChangeReps={(reps) => drafts.changeReps(liftKey, reps)}
        onNudgeEstimate={(kg) => drafts.nudgeEstimate(liftKey, kg)}
      />
      <PrimaryButton
        label={copy.cta}
        disabled={!canSave}
        testID="save-one-rep-max"
        onPress={confirm}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.m,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
});
