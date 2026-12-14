import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import type { Equipment } from '@/domain/lifts';
import { strings } from '@/strings';
import { borderWidths, colors, radius, space, textStyles } from '@/theme';
import { LogDraft, SCHEME_LIMITS } from './utils/logDraft';

const copy = strings.logSession;

const SchemeBox = ({ label, children }: { label: string; children: ReactNode }) => (
  <View style={styles.box}>
    <Text style={textStyles.label}>{label}</Text>
    {children}
  </View>
);

/** The box's text and what to do with it: see `useFillWeight`. */
export type FillWeightBox = {
  text: string;
  changeText: (text: string) => void;
  settle: () => void;
};

/**
 * Sets / Reps / % 1RM steppers. In kg (a log that isn't a %, or a lift with no 1RM)
 * the % box becomes a typed "kg" box.
 */
export const SchemeParams = ({
  draft,
  equipment,
  showsPercent,
  onChangeSetCount,
  onChangeReps,
  onChangePercent,
  fillWeight,
}: {
  draft: LogDraft;
  equipment: Equipment;
  showsPercent: boolean;
  onChangeSetCount: (count: number) => void;
  onChangeReps: (reps: number) => void;
  onChangePercent: (percent: number) => void;
  fillWeight: FillWeightBox;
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
    {showsPercent ? (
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
        {/* No %: one weight for every set, typed on the number pad. */}
        <TextInput
          value={fillWeight.text}
          onChangeText={fillWeight.changeText}
          onBlur={fillWeight.settle}
          keyboardType="decimal-pad"
          selectTextOnFocus
          accessibilityLabel={copy.scheme.kg}
          testID="scheme-kg"
          style={styles.fillInput}
        />
      </SchemeBox>
    )}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s },
  box: {
    flex: 1,
    alignItems: 'center',
    gap: space.xxs,
    paddingTop: space.s,
    paddingBottom: space.xxs,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: radius.field,
  },
  fillInput: {
    minHeight: 44,
    minWidth: 80,
    padding: 0,
    textAlign: 'center',
    ...textStyles.value,
  },
});
