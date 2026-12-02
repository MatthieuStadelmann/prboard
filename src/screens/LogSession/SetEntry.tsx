import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import type { Equipment } from '@/domain/lifts';
import type { LoggedSet } from '@/domain/logs';
import { lightestLoadKg, MAX_LOAD_KG } from '@/domain/plates';
import { formatLoadShort } from '@/format';
import { strings } from '@/strings';
import { colors, STACKED_LAYOUT_FONT_SCALE, textStyles } from '@/theme';
import { SCHEME_LIMITS } from './utils/logDraft';

const copy = strings.logSession;
const WEIGHT_STEP_KG = 0.5;

/**
 * One set: weight × reps, each with its own stepper, so fixing the exception ("the
 * last set was 9 reps") is a tap or two. Pull-ups show the belt: "+16", "+0".
 */
export const SetEntry = ({
  index,
  set,
  equipment,
  isLast,
  onChange,
}: {
  index: number;
  set: LoggedSet;
  equipment: Equipment;
  isLast: boolean;
  onChange: (set: LoggedSet) => void;
}) => {
  // Label, two steppers and "×" don't fit one line from xxxLarge: the label goes above.
  const { fontScale } = useWindowDimensions();
  const isStacked = fontScale > STACKED_LAYOUT_FONT_SCALE;
  return (
    <View
      style={[styles.row, isStacked && styles.rowStacked, !isLast && styles.divider]}
      testID={`set-${index}`}
    >
      <Text style={[textStyles.label, styles.setLabel, isStacked && styles.setLabelStacked]}>
        {copy.setLabel(index + 1)}
      </Text>
      <Stepper
        value={set.weightKg}
        onChange={(weightKg) => onChange({ ...set, weightKg })}
        min={lightestLoadKg(equipment)}
        max={MAX_LOAD_KG}
        step={WEIGHT_STEP_KG}
        display={formatLoadShort(set.weightKg, equipment)}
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
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 2 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  rowStacked: { flexWrap: 'wrap', paddingVertical: 8 },
  setLabel: { flex: 1 },
  setLabelStacked: { flexBasis: '100%' },
  times: { ...textStyles.body, paddingHorizontal: 2 },
});
