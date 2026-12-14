import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import { EPLEY_MAX_REPS } from '@/domain/oneRepMax';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { formatLoadShort } from '@/format';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import type { OneRepMaxDraftEntry } from './hooks/useOneRepMaxDrafts';

const copy = strings.oneRepMaxField;
const NUDGE_STEP_KG = 0.5;

/**
 * One lift's 1RM on the Set 1RM sheet: the 1RM on the number pad, or "Estimate from a set" (the
 * set's weight on the number pad × a reps stepper, the estimate in a stepper to nudge).
 */
export const OneRepMaxField = ({
  row,
  name,
  isLast,
  onChangeText,
  onSettleText,
  onToggleEstimate,
  onFillBodyweight,
  onChangeReps,
  onNudgeEstimate,
}: {
  row: OneRepMaxDraftEntry;
  name: string;
  isLast: boolean;
  onChangeText: (text: string) => void;
  onSettleText: () => void;
  onToggleEstimate: () => void;
  onFillBodyweight: () => void;
  onChangeReps: (reps: number) => void;
  onNudgeEstimate: (kg: number) => void;
}) => {
  const { draft, error, key, equipment, oneRepMax } = row;
  return (
    <View style={[styles.field, !isLast && styles.divider]}>
      <View style={styles.mainLine}>
        <View style={styles.nameColumn}>
          <Text style={textStyles.strong}>{name}</Text>
          <Pressable
            onPress={onToggleEstimate}
            testID={`estimate-toggle-${key}`}
            style={styles.link}
            hitSlop={8}
          >
            <Text style={styles.toggle}>
              {draft.mode === 'typed' ? copy.estimateFromSet : copy.knowMyOneRepMax}
            </Text>
          </Pressable>
          {/* Pull-ups only, "I know my 1RM" only: a set at +0 estimates +0 whatever the reps. */}
          {draft.mode === 'typed' && equipment === 'bodyweight' && (
            <View style={styles.orLine}>
              <Text style={styles.or}>{copy.orUseBodyweight.or}</Text>
              {/* No slop above: it would overlap the link on the line before. */}
              <Pressable
                onPress={onFillBodyweight}
                testID={`bodyweight-${key}`}
                hitSlop={{ top: 0, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.toggle}>{copy.orUseBodyweight.link}</Text>
              </Pressable>
            </View>
          )}
        </View>
        {draft.mode === 'typed' ? (
          <View style={styles.box}>
            <TextInput
              value={draft.text}
              onChangeText={onChangeText}
              onBlur={onSettleText}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder={copy.empty}
              placeholderTextColor={colors.muted}
              accessibilityLabel={name}
              testID={`one-rep-max-${key}`}
              style={styles.boxInput}
            />
            <Text style={styles.unit}>{strings.common.kg}</Text>
          </View>
        ) : (
          <View style={[styles.box, styles.boxFilled]}>
            {oneRepMax ? (
              <Stepper
                value={oneRepMax.kg}
                onChange={onNudgeEstimate}
                min={lightestLoadKg(equipment)}
                max={MAX_LOAD_KG}
                step={NUDGE_STEP_KG}
                display={formatLoadShort(oneRepMax.kg, equipment)}
                label={name}
                testID={`estimate-${key}`}
              />
            ) : (
              <Text style={styles.boxValue} testID={`estimate-${key}-value`}>
                {copy.empty}
              </Text>
            )}
          </View>
        )}
      </View>

      {draft.mode === 'estimate' && (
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
            style={styles.setWeight}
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
      )}

      {error && (
        <Text style={styles.error} testID={`one-rep-max-error-${key}`}>
          {strings.typedWeight[error]}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  field: { paddingVertical: 7 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  mainLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 58,
  },
  nameColumn: { flexShrink: 1 },
  // Wraps the Bodyweight link under "Estimate from a set" with large text.
  // The link only as wide as its words, so the slop beside it stays on the text.
  link: { alignSelf: 'flex-start' },
  // "or use bodyweight" under "Estimate from a set": only "use bodyweight" is the link.
  orLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  or: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: colors.muted },
  toggle: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 24,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: layout.tapTarget,
    minWidth: 112,
    paddingHorizontal: 14,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
  },
  boxFilled: {
    backgroundColor: colors.surface,
    borderColor: colors.surface,
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  boxInput: {
    flex: 1,
    padding: 0,
    textAlign: 'right',
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.ink,
  },
  boxValue: { fontFamily: fonts.semibold, fontSize: 20, color: colors.muted },
  unit: { fontFamily: fonts.mono, fontSize: 14, color: colors.muted },
  setLine: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8 },
  // Its unit sits after it, like "reps" after the stepper: "100 kg × 3 reps".
  setWeight: {
    minWidth: 84,
    minHeight: 40,
    paddingVertical: 0,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 20,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.ink,
  },
  times: { fontFamily: fonts.regular, fontSize: 16, color: colors.muted },
  // The only error signal (red is for PRs): General Sans, larger than a label.
  error: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink, paddingBottom: 8 },
});
