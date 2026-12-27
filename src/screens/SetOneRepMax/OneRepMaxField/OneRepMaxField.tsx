import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '@/components/Card';
import { Stepper } from '@/components/Stepper';
import { TypedWeightErrorMessage } from '@/components/TypedWeightErrorMessage';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { formatLoad, formatLoadUnit } from '@/format';
import { strings } from '@/strings';
import { borderWidths, colors, field, layout, space, textStyles } from '@/theme';
import type { OneRepMaxDraftEntry } from './hooks/useOneRepMaxDrafts';

const copy = strings.oneRepMaxField;
const NUDGE_STEP_KG = 0.5;

/**
 * One lift's 1RM on the Set 1RM sheet (section 2): the set, the weight on the number pad ×
 * a reps stepper, then the 1RM it gives, big. A single is the 1RM itself; 2 to 8 reps
 * estimate it, and − and + appear to nudge the estimate. Their room is always kept, so
 * nothing moves when the reps change.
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
  const { draft, error, key, equipment, oneRepMax, isBodyweightForReps } = row;
  const isEstimate = !!oneRepMax && draft.reps > 1;
  const isOnBelt = equipment === 'bodyweight';
  const resultKg = oneRepMax?.kg ?? 0;

  return (
    <View style={styles.field}>
      <View style={styles.group}>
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

      <Card style={styles.result}>
        <Text style={textStyles.label}>{copy.result}</Text>
        <Stepper
          value={resultKg}
          onChange={onNudgeEstimate}
          min={lightestLoadKg(equipment)}
          max={MAX_LOAD_KG}
          step={NUDGE_STEP_KG}
          display={oneRepMax ? formatLoad(resultKg, equipment) : copy.empty}
          unit={oneRepMax ? formatLoadUnit(resultKg, equipment) : undefined}
          size="display"
          isFixed={!isEstimate}
          label={copy.estimateLabel}
          testID={isEstimate ? `estimate-${key}` : `one-rep-max-result-${key}`}
        />
      </Card>
      {/* Pull-ups: the estimate guesses low, or bodyweight gives none; the room kept on every pull-up, so nothing jumps. */}
      {isOnBelt && (
        <Text style={[textStyles.footnote, styles.beltEstimate]}>
          {isEstimate && copy.hint.estimatedOnBelt}
          {isBodyweightForReps && copy.hint.bodyweightForReps}
        </Text>
      )}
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
    ...field,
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
  result: { gap: space.xs, paddingVertical: space.m },
  // Two lines, said or not, so a pull-up's sheet stays the same height.
  beltEstimate: { minHeight: 2 * textStyles.footnote.lineHeight },
  // The weight is the field the error is about.
  invalid: { borderWidth: borderWidths.invalid, borderColor: colors.error },
});
