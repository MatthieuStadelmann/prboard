import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import { TypedWeightErrorMessage } from '@/components/TypedWeightErrorMessage';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { formatLoadWithUnit } from '@/format';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';
import type { OneRepMaxDraftEntry } from './hooks/useOneRepMaxDrafts';

const copy = strings.oneRepMaxField;
const NUDGE_STEP_KG = 0.5;

/**
 * One lift's 1RM on the Set 1RM sheet, as one form (section 2): "Your best set", the
 * weight on the number pad × a reps stepper, then the 1RM it gives. 1 rep → "Tested 1RM",
 * the weight itself; 2 to 8 → "Estimated 1RM" in a stepper to nudge. The result row
 * keeps its place, so the sheet doesn't jump when the reps change.
 */
export const OneRepMaxField = ({
  row,
  name,
  onChangeText,
  onSettleText,
  onFillBodyweight,
  onChangeReps,
  onNudgeEstimate,
}: {
  row: OneRepMaxDraftEntry;
  name: string;
  onChangeText: (text: string) => void;
  onSettleText: () => void;
  onFillBodyweight: () => void;
  onChangeReps: (reps: number) => void;
  onNudgeEstimate: (kg: number) => void;
}) => {
  const { draft, error, key, equipment, oneRepMax } = row;
  const isEstimate = draft.reps > 1;
  const isOnBelt = equipment === 'bodyweight';

  const resultLabel = !oneRepMax
    ? copy.result.none
    : isEstimate
      ? copy.result.estimated
      : copy.result.tested;
  const hint = !oneRepMax
    ? copy.hint.none(EPLEY_MAX_REPS)
    : !isEstimate
      ? copy.hint.tested
      : isOnBelt
        ? copy.hint.estimatedOnBelt
        : copy.hint.estimated(draft.reps);

  return (
    <View style={styles.field}>
      <Text style={textStyles.strong}>{name}</Text>

      <View style={styles.group}>
        <Text style={textStyles.label}>{copy.bestSet}</Text>
        <View style={styles.setLine}>
          <TextInput
            value={draft.weightText}
            onChangeText={onChangeText}
            onBlur={onSettleText}
            keyboardType="decimal-pad"
            selectTextOnFocus
            placeholder={copy.empty}
            placeholderTextColor={colors.muted}
            accessibilityLabel={copy.setWeight(name)}
            testID={`set-weight-${key}`}
            style={[styles.setWeight, !!error && styles.invalid]}
          />
          <Text style={textStyles.label}>{strings.common.kg}</Text>
          <Text style={styles.times}>{strings.common.times}</Text>
          <Stepper
            value={draft.reps}
            onChange={onChangeReps}
            min={1}
            max={EPLEY_MAX_REPS}
            label={copy.setReps}
            testID={`set-reps-${key}`}
          />
          <Text style={textStyles.label}>{copy.setReps}</Text>
        </View>
        {/* Pull-ups count only the belt (section 1); "use bodyweight" fills 0 in the weight. */}
        {isOnBelt && (
          <View style={styles.beltLine}>
            <Text style={textStyles.footnote}>{copy.beltOnly}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={onFillBodyweight}
              testID={`bodyweight-${key}`}
              hitSlop={layout.linkHitSlop}
            >
              <Text style={styles.link}>{copy.useBodyweight}</Text>
            </Pressable>
          </View>
        )}
        {error && <TypedWeightErrorMessage error={error} testID={`one-rep-max-error-${key}`} />}
      </View>

      <View style={styles.divider} />

      <View style={styles.group}>
        <View style={styles.resultLine}>
          <Text style={textStyles.label}>{resultLabel}</Text>
          {oneRepMax && isEstimate ? (
            <View style={styles.estimateBox}>
              <Stepper
                value={oneRepMax.kg}
                onChange={onNudgeEstimate}
                min={lightestLoadKg(equipment)}
                max={MAX_LOAD_KG}
                step={NUDGE_STEP_KG}
                display={formatLoadWithUnit(oneRepMax.kg, equipment)}
                label={copy.estimateLabel}
                testID={`estimate-${key}`}
              />
            </View>
          ) : (
            <Text
              style={[styles.resultValue, !oneRepMax && styles.resultEmpty]}
              testID={`one-rep-max-result-${key}`}
            >
              {oneRepMax ? formatLoadWithUnit(oneRepMax.kg, equipment) : copy.empty}
            </Text>
          )}
        </View>
        <Text style={textStyles.footnote}>{hint}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: space.m, paddingVertical: space.s },
  group: { gap: space.s },
  setLine: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  // Its unit sits after it, like "reps" after the stepper: "100 kg × 3 reps".
  setWeight: {
    minWidth: 84,
    minHeight: 40,
    paddingVertical: 0,
    paddingHorizontal: space.s,
    borderWidth: borderWidths.outline,
    borderColor: colors.card,
    backgroundColor: colors.card,
    borderRadius: radius.field,
    textAlign: 'center',
    ...textStyles.value,
  },
  times: textStyles.body,
  // "Weight on the belt only." and the link that fills 0, on one line.
  beltLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.m,
  },
  link: textStyles.actionLink,
  // On the white sheet, not a grey card: the card grey, so it shows.
  divider: { height: borderWidths.hairline, backgroundColor: colors.card },
  // As tall as the estimate's stepper, so the row doesn't move between 1 and 2 reps.
  resultLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    minHeight: layout.tapTarget,
  },
  estimateBox: {
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: space.xs,
  },
  resultValue: textStyles.value,
  resultEmpty: { color: colors.muted },
  // The weight is the field the error is about.
  invalid: { borderWidth: borderWidths.invalid, borderColor: colors.error },
});
