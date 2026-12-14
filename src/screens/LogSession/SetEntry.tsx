import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { strings } from '@/strings';
import { colors, fonts, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';
import type { TypedWeightError } from '@/utils/typedWeightText';
import { SCHEME_LIMITS } from './utils/logDraft';

const copy = strings.logSession;
const WEIGHT_STEP_KG = 0.5;

/**
 * One set: weight × reps. The weight is typed on the number pad or nudged with − +;
 * reps have a stepper, so fixing the exception ("the last set was 9 reps") is a tap or
 * two. Pull-ups show the belt: "+16", "+0". A refused weight says why under the set.
 */
export const SetEntry = ({
  index,
  set,
  equipment,
  isLast,
  weightText,
  weightError,
  onChangeWeightText,
  onSettleWeight,
  onChange,
}: {
  index: number;
  set: LoggedSet;
  equipment: Equipment;
  isLast: boolean;
  weightText: string;
  weightError: TypedWeightError | null;
  onChangeWeightText: (text: string) => void;
  onSettleWeight: () => void;
  onChange: (set: LoggedSet) => void;
}) => {
  // Label, two steppers and "×" don't fit one line from xxxLarge: the label goes above.
  const { fontScale } = useWindowDimensions();
  const isStacked = fontScale > STACKED_LAYOUT_FONT_SCALE;
  return (
    <View style={!isLast && styles.divider} testID={`set-${index}`}>
      <View style={[styles.row, isStacked && styles.rowStacked]}>
        <Text
          style={[
            textStyles.label,
            styles.setLabel,
            isStacked && styles.setLabelStacked,
            set.isAmrap && styles.amrapLabel,
          ]}
          testID={`set-${index}-label`}
        >
          {set.isAmrap ? copy.amrap : copy.setLabel(index + 1)}
        </Text>
        <Stepper
          value={set.weightKg}
          onChange={(weightKg) => onChange({ ...set, weightKg })}
          min={lightestLoadKg(equipment)}
          max={MAX_LOAD_KG}
          step={WEIGHT_STEP_KG}
          typed={{
            text: weightText,
            onChangeText: onChangeWeightText,
            onBlur: onSettleWeight,
            prefix: equipment === 'bodyweight' ? '+' : undefined,
          }}
          label={copy.stepperLabels.setWeight(index + 1)}
          testID={`set-${index}-weight`}
        />
        <Text style={styles.times}>{strings.common.times}</Text>
        <Stepper
          value={set.reps}
          onChange={(reps) => onChange({ ...set, reps })}
          {...SCHEME_LIMITS.reps}
          label={copy.stepperLabels.setReps(index + 1)}
          testID={`set-${index}-reps`}
        />
      </View>
      {weightError && (
        <Text style={styles.error} testID={`set-${index}-weight-error`}>
          {strings.typedWeight[weightError]}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 2 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  rowStacked: { flexWrap: 'wrap', paddingVertical: 8 },
  setLabel: { flex: 1 },
  setLabelStacked: { flexBasis: '100%' },
  // "AMRAP" in ink, the other set names muted (canvas "PR Board — AMRAP").
  amrapLabel: { color: colors.ink },
  times: { ...textStyles.body, paddingHorizontal: 2 },
  // Like the Set 1RM sheet's error: the only error signal (red is for PRs).
  error: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink, paddingBottom: 8 },
});
