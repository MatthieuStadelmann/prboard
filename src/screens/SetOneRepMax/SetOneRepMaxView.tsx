import { Keyboard, Pressable, StyleSheet, Text } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { OneRepMaxField } from './OneRepMaxField';
import type { OneRepMaxDraftEntry } from './OneRepMaxField/hooks/useOneRepMaxDrafts';

const copy = strings.setOneRepMax;

/**
 * The Set 1RM sheet as drawn: the 1RM is your best set; a single is the 1RM, more reps
 * estimate it. Tapping the sheet outside the field closes the number pad (it has no Done
 * key). Props in, callbacks out: the app's screen and the website both render it.
 */
export const SetOneRepMaxView = ({
  liftName,
  row,
  canSave,
  onChangeText,
  onSettleText,
  onFillBodyweight,
  onChangeReps,
  onNudgeEstimate,
  onSave,
}: {
  liftName: string;
  row: OneRepMaxDraftEntry;
  canSave: boolean;
  onChangeText: (text: string) => void;
  onSettleText: () => void;
  onFillBodyweight: () => void;
  onChangeReps: (reps: number) => void;
  onNudgeEstimate: (kg: number) => void;
  onSave: () => void;
}) => (
  <Pressable style={styles.sheet} onPress={Keyboard.dismiss} accessible={false}>
    <Text style={textStyles.headerTitle} accessibilityRole="header">
      {copy.title}
    </Text>
    <OneRepMaxField
      row={row}
      name={liftName}
      onChangeText={onChangeText}
      onSettleText={onSettleText}
      onFillBodyweight={onFillBodyweight}
      onChangeReps={onChangeReps}
      onNudgeEstimate={onNudgeEstimate}
    />
    <PrimaryButton
      label={copy.cta}
      disabled={!canSave}
      testID="save-one-rep-max"
      onPress={onSave}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  sheet: {
    gap: space.m,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
});
