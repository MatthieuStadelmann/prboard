import { ReactNode, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import type { Equipment } from '@/domain/lifts';
import { formatKg } from '@/format';
import { strings } from '@/strings';
import { colors, fonts, textStyles } from '@/theme';
import { settleTypedText, TypedWeightError } from '@/utils/typedWeightText';
import { LogDraft, SCHEME_LIMITS } from './utils/logDraft';

const copy = strings.logSession;

const SchemeBox = ({ label, children }: { label: string; children: ReactNode }) => (
  <View style={styles.box}>
    <Text style={textStyles.label}>{label}</Text>
    {children}
  </View>
);

/**
 * No 1RM, no %: the weight for every set is typed on the number pad and checked when
 * the field is left, like any typed weight (section 2).
 */
const FillWeightField = ({
  fillKg,
  equipment,
  onChange,
  onError,
}: {
  fillKg: number;
  equipment: Equipment;
  onChange: (kg: number) => void;
  onError: (error: TypedWeightError | null) => void;
}) => {
  const [text, setText] = useState(formatKg(fillKg));
  const settle = () => {
    const settled = settleTypedText(text, equipment);
    onError(settled.error);
    if (settled.text === '') return setText(formatKg(fillKg));
    setText(settled.text);
    onChange(Number(settled.text));
  };
  return (
    <TextInput
      value={text}
      onChangeText={setText}
      onBlur={settle}
      keyboardType="decimal-pad"
      selectTextOnFocus
      accessibilityLabel={copy.scheme.kg}
      testID="scheme-kg"
      style={styles.fillInput}
    />
  );
};

/** Sets / Reps / % 1RM steppers. With no 1RM the % box becomes a typed "kg" box. */
export const SchemeParams = ({
  draft,
  equipment,
  hasOneRepMax,
  onChangeSetCount,
  onChangeReps,
  onChangePercent,
  onChangeFillKg,
  onFillError,
}: {
  draft: LogDraft;
  equipment: Equipment;
  hasOneRepMax: boolean;
  onChangeSetCount: (count: number) => void;
  onChangeReps: (reps: number) => void;
  onChangePercent: (percent: number) => void;
  onChangeFillKg: (kg: number) => void;
  onFillError: (error: TypedWeightError | null) => void;
}) => (
  <View style={styles.row}>
    <SchemeBox label={copy.scheme.sets}>
      <Stepper
        value={draft.sets.length}
        onChange={onChangeSetCount}
        {...SCHEME_LIMITS.sets}
        label={copy.stepperLabels.sets}
        testID="scheme-sets"
      />
    </SchemeBox>
    <SchemeBox label={copy.scheme.reps}>
      <Stepper
        value={draft.reps}
        onChange={onChangeReps}
        {...SCHEME_LIMITS.reps}
        label={copy.stepperLabels.reps}
        testID="scheme-reps"
      />
    </SchemeBox>
    {hasOneRepMax ? (
      <SchemeBox label={copy.scheme.percent}>
        <Stepper
          value={draft.percent}
          onChange={onChangePercent}
          {...SCHEME_LIMITS.percent}
          label={copy.stepperLabels.percent}
          testID="scheme-percent"
        />
      </SchemeBox>
    ) : (
      <SchemeBox label={equipment === 'bodyweight' ? copy.scheme.beltKg : copy.scheme.kg}>
        <FillWeightField
          fillKg={draft.fillKg}
          equipment={equipment}
          onChange={onChangeFillKg}
          onError={onFillError}
        />
      </SchemeBox>
    )}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingTop: 10,
    paddingBottom: 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 20,
  },
  fillInput: {
    height: 44,
    minWidth: 80,
    padding: 0,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.ink,
  },
});
