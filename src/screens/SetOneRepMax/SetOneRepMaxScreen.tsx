import type { StaticScreenProps } from '@react-navigation/native';
import { Keyboard, Pressable, StyleSheet, Text } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { LiftKey } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { useSetOneRepMax } from './hooks/useSetOneRepMax';
import { OneRepMaxField } from './OneRepMaxField';

const copy = strings.setOneRepMax;

/**
 * A bottom sheet over Lift detail: the empty state's "Set 1RM", or "Change". The 1RM is
 * typed, or estimated from a set. The AMRAP warning's Change passes `amrap`: the sheet
 * opens on "Estimate from a set", filled with it. No Cancel: the scrim and the swipe down close it.
 * Tapping the sheet outside the field closes the number pad (it has no Done key).
 */
export const SetOneRepMaxScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  liftKey: LiftKey;
  amrap?: Pick<LoggedSet, 'weightKg' | 'reps'>;
}>) => {
  const { liftId, liftKey, amrap } = route.params;
  const { drafts, canSave, confirm } = useSetOneRepMax(liftId, liftKey, amrap);
  const [row] = drafts.rows;

  return (
    <Pressable style={styles.sheet} onPress={Keyboard.dismiss} accessible={false}>
      <Text style={textStyles.headerTitle}>{copy.title}</Text>
      <OneRepMaxField
        row={row}
        name={strings.lifts.names[liftKey]}
        isLast
        onChangeText={(text) => drafts.changeText(liftKey, text)}
        onSettleText={() => drafts.settleText(liftKey)}
        onToggleEstimate={() => drafts.toggleEstimate(liftKey)}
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
    gap: 12,
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.board,
  },
});
