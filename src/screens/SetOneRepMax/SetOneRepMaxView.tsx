import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { countsOnlySingles } from '@/domain/lifts';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { formatLoadWithUnit } from '@/format';
import type { TypedBodyweightField } from '@/hooks/useTypedBodyweight';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import { OneRepMaxField } from './OneRepMaxField';
import type { OneRepMaxDraftEntry } from './OneRepMaxField/hooks/useOneRepMaxDrafts';

const copy = strings.setOneRepMax;

/**
 * The Set 1RM sheet as drawn (canvas "PR Board — Estimate from a set", H): the lift, what
 * to type, the set, the 1RM it gives big, and Save with the kilos. Tapping the sheet outside the field closes the number pad (it has no Done
 * key). Props in, callbacks out: the app's screen and the website both render it.
 */
export const SetOneRepMaxView = ({
  liftName,
  row,
  bodyweight,
  canSave,
  onChangeText,
  onSettleText,
  onChangeReps,
  onNudgeEstimate,
  onSave,
}: {
  liftName: string;
  row: OneRepMaxDraftEntry;
  /** `null` on a barbell. */
  bodyweight: TypedBodyweightField | null;
  canSave: boolean;
  onChangeText: (text: string) => void;
  onSettleText: () => void;
  onChangeReps: (reps: number) => void;
  onNudgeEstimate: (kg: number) => void;
  onSave: () => void;
}) => (
  <Sheet style={styles.sheet} closesKeyboard>
    <View style={styles.heading}>
      <Text
        style={textStyles.headerTitle}
        accessibilityRole="header"
        testID="set-one-rep-max-title"
      >
        {liftName}
      </Text>
      <Text style={textStyles.bodySmall}>
        {countsOnlySingles(row) ? copy.leadOlympic : copy.lead(EPLEY_MAX_REPS)}
      </Text>
    </View>
    <OneRepMaxField
      row={row}
      bodyweight={bodyweight}
      name={liftName}
      onChangeText={onChangeText}
      onSettleText={onSettleText}
      onChangeReps={onChangeReps}
      onNudgeEstimate={onNudgeEstimate}
    />
    <PrimaryButton
      label={copy.cta(row.oneRepMax && formatLoadWithUnit(row.oneRepMax.kg))}
      disabled={!canSave}
      testID="save-one-rep-max"
      onPress={onSave}
    />
  </Sheet>
);

const styles = StyleSheet.create({
  sheet: { gap: space.m },
  heading: { gap: space.s },
});
