import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import { TypedValueErrorMessage } from '@/components/TypedValueErrorMessage';
import { BELT_STEP_KG, snapToBeltStep } from '@/domain/beltTable';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { useDivider } from '@/hooks/useDivider';
import { strings } from '@/strings';
import { colors, space, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';
import type { TypedWeightError } from '@/utils/typedWeightText';
import { SCHEME_LIMITS } from './utils/logDraft';

const copy = strings.logSession;
const WEIGHT_STEP_KG: Record<Equipment, number> = { barbell: 0.5, bodyweight: BELT_STEP_KG };

/**
 * One set: weight × reps. Both are typed on the number pad or nudged with − +, so
 * fixing the exception ("the last set was 9 reps") is a tap or two. Pull-ups show the
 * belt and step by one plate. A refused number says why under the set.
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
  repsText,
  repsError,
  onChangeRepsText,
  onSettleReps,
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
  /** `null` when the reps aren't being typed. */
  repsText: string | null;
  repsError: string | null;
  onChangeRepsText: (text: string) => void;
  onSettleReps: () => void;
  onChange: (change: Partial<LoggedSet>) => void;
}) => {
  // Label, two steppers and "×" don't fit one line from xxxLarge: the label goes above.
  const { fontScale } = useWindowDimensions();
  const { divider } = useDivider();
  const isStacked = fontScale > STACKED_LAYOUT_FONT_SCALE;
  return (
    <View style={!isLast && divider} testID={`set-${index}`}>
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
          onChange={(weightKg) =>
            onChange({
              weightKg:
                equipment === 'bodyweight' ? snapToBeltStep(set.weightKg, weightKg) : weightKg,
            })
          }
          min={lightestLoadKg(equipment)}
          max={MAX_LOAD_KG}
          step={WEIGHT_STEP_KG[equipment]}
          typed={{
            text: weightText,
            onChangeText: onChangeWeightText,
            onBlur: onSettleWeight,
            isInvalid: weightError !== null,
          }}
          label={copy.stepperLabels.setWeight(index + 1)}
          testID={`set-${index}-weight`}
        />
        <Text style={styles.times}>{strings.common.times}</Text>
        <Stepper
          value={set.reps}
          onChange={(reps) => onChange({ reps })}
          {...SCHEME_LIMITS.reps}
          typed={{
            text: repsText ?? String(set.reps),
            onChangeText: onChangeRepsText,
            onBlur: onSettleReps,
            isInvalid: repsError !== null,
          }}
          label={copy.stepperLabels.setReps(index + 1)}
          testID={`set-${index}-reps`}
        />
      </View>
      {weightError && (
        <TypedValueErrorMessage
          message={strings.typedWeight[weightError]}
          testID={`set-${index}-weight-error`}
        />
      )}
      {repsError && (
        <TypedValueErrorMessage message={repsError} testID={`set-${index}-reps-error`} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: space.xxs },
  rowStacked: { flexWrap: 'wrap', paddingVertical: space.s },
  setLabel: { flex: 1 },
  setLabelStacked: { flexBasis: '100%' },
  // "AMRAP" in ink, the other set names muted (canvas "PR Board — AMRAP").
  amrapLabel: { color: colors.ink },
  times: { ...textStyles.body, paddingHorizontal: space.xxs },
});
