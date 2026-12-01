import type { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { OneRepMaxField, useOneRepMaxDrafts } from '@/components/OneRepMaxField';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { LiftKey } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { useSaveOneRepMax } from './hooks/useSaveOneRepMax';

const copy = strings.setOneRepMax;

/**
 * A bottom sheet over Lift detail: the empty state's "Set 1RM", or "Change". The same
 * field as onboarding (typed, or estimated from a set). No Cancel: the scrim and the
 * swipe down close it.
 */
export const SetOneRepMaxScreen = ({
  route,
}: StaticScreenProps<{ liftId: string; liftKey: LiftKey }>) => {
  const { liftId, liftKey } = route.params;
  const drafts = useOneRepMaxDrafts([liftKey]);
  const [row] = drafts.rows;
  const { save, isSaving } = useSaveOneRepMax(liftId);
  const { oneRepMax } = row;

  return (
    <View style={styles.sheet}>
      <Text style={textStyles.headerTitle}>{copy.title}</Text>
      <OneRepMaxField
        row={row}
        name={strings.lifts.names[liftKey]}
        isLast
        onChangeText={(text) => drafts.changeText(liftKey, text)}
        onSettleText={() => drafts.settleText(liftKey)}
        onToggleEstimate={() => drafts.toggleEstimate(liftKey)}
        onChangeReps={(reps) => drafts.changeReps(liftKey, reps)}
        onNudgeEstimate={(kg) => drafts.nudgeEstimate(liftKey, kg)}
      />
      <PrimaryButton
        label={copy.cta}
        disabled={!oneRepMax || isSaving}
        testID="save-one-rep-max"
        onPress={() => oneRepMax && save(oneRepMax)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: 12,
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
});
