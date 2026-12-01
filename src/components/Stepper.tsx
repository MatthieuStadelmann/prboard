import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '@/strings';
import { colors, fonts, layout } from '@/theme';
import { MinusIcon, PlusIcon } from './icons';

/**
 * − value +, for nudging a number (reps, sets, %). The buttons stop at `min` / `max`.
 * `label` names the value for screen readers and tests ("reps" → "Less reps").
 */
export const Stepper = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  display = String(value),
  testID,
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  display?: string;
  testID?: string;
}) => {
  const canDecrease = value - step >= min;
  const canIncrease = value + step <= max;
  return (
    <View style={styles.row} testID={testID}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.common.decrease(label)}
        testID={testID && `${testID}-decrease`}
        disabled={!canDecrease}
        onPress={() => onChange(value - step)}
        style={styles.button}
      >
        <MinusIcon size={18} color={canDecrease ? colors.ink : colors.line} />
      </Pressable>
      <Text style={styles.value} testID={testID && `${testID}-value`}>
        {display}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.common.increase(label)}
        testID={testID && `${testID}-increase`}
        disabled={!canIncrease}
        onPress={() => onChange(value + step)}
        style={styles.button}
      >
        <PlusIcon size={18} color={canIncrease ? colors.ink : colors.line} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    width: 32,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    minWidth: 36,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
});
