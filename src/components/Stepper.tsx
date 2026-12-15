import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type ViewProps } from 'react-native';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { playSelectionHaptic } from '@/utils/haptics';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';
import { MinusIcon, PlusIcon } from './icons';

const REPEAT_EVERY_MS = 70;

// The buttons are 32 wide to keep three steppers on a row; the slop brings the
// touch area to 44 × 52, over the 44 pt (iOS) and 48 dp (Android) minimums.
const BUTTON_WIDTH = 32;
// Sideways, up to a full tap target: the button is narrower than one.
const HIT_SLOP = {
  top: space.xs,
  bottom: space.xs,
  left: (layout.tapTarget - BUTTON_WIDTH) / 2,
  right: (layout.tapTarget - BUTTON_WIDTH) / 2,
};

/**
 * − value +, for nudging a number (reps, sets, %, a set's weight). The buttons stop at
 * `min` / `max`. Holding a button keeps stepping (75 → 100 % without 25 taps).
 * `label` names the value for screen readers ("reps" → "Less reps"). With `typed`, the
 * value is a number-pad field too (a set's weight: 112.5 → 140 is one typing, not 55
 * taps); its text and checks belong to the caller. Without it, VoiceOver adjusts the
 * value with a swipe up or down.
 */
export const Stepper = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  display = String(value),
  typed,
  testID,
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  display?: string;
  typed?: {
    text: string;
    onChangeText: (text: string) => void;
    onBlur: () => void;
    /** The typed text was refused: the line under it turns to the error colour. */
    isInvalid?: boolean;
  };
  testID?: string;
}) => {
  // Holding repeats from a timer, which would only see the value of the render it
  // started in: these refs always hold the latest.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const { iconSize } = useScaledIconSize(18);
  const stopRepeating = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopRepeating, []);

  const stepBy = (delta: number) => {
    const next = latest.current.value + delta;
    if (next < min || next > max) return stopRepeating();
    latest.current.value = next;
    latest.current.onChange(next);
    playSelectionHaptic();
  };
  // A hold steps at once, then keeps stepping: a slow tap (released just after
  // `delayLongPress`) counts as a hold, and would otherwise add nothing.
  const startRepeating = (delta: number) => {
    stopRepeating();
    stepBy(delta);
    timer.current = setInterval(() => stepBy(delta), REPEAT_EVERY_MS);
  };

  const canDecrease = value - step >= min;
  const canIncrease = value + step <= max;
  const button = (delta: number, isEnabled: boolean, suffix: string, a11yLabel: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      testID={testID && `${testID}-${suffix}`}
      disabled={!isEnabled}
      hitSlop={HIT_SLOP}
      onPress={() => stepBy(delta)}
      onLongPress={() => startRepeating(delta)}
      delayLongPress={350}
      onPressOut={stopRepeating}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {delta < 0 ? (
        <MinusIcon size={iconSize} color={isEnabled ? colors.ink : colors.inactive} />
      ) : (
        <PlusIcon size={iconSize} color={isEnabled ? colors.ink : colors.inactive} />
      )}
    </Pressable>
  );

  // Without typing, VoiceOver gets one adjustable element ("reps, 5"; swipe up or down)
  // instead of three stops: −, a bare "5", +. A typed weight keeps its own field.
  const adjustable: ViewProps = typed
    ? {}
    : {
        accessible: true,
        accessibilityRole: 'adjustable',
        accessibilityLabel: label,
        accessibilityValue: { text: display },
        accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
        onAccessibilityAction: ({ nativeEvent }) =>
          stepBy(nativeEvent.actionName === 'increment' ? step : -step),
      };

  return (
    <View style={styles.row} testID={testID} {...adjustable}>
      {button(-step, canDecrease, 'decrease', strings.common.decrease(label))}
      {typed ? (
        <View style={styles.typedValue}>
          <TextInput
            value={typed.text}
            onChangeText={typed.onChangeText}
            onBlur={typed.onBlur}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel={label}
            testID={testID && `${testID}-value`}
            style={[styles.value, styles.input, typed.isInvalid && styles.inputInvalid]}
          />
        </View>
      ) : (
        <Text style={styles.value} testID={testID && `${testID}-value`}>
          {display}
        </Text>
      )}
      {button(step, canIncrease, 'increase', strings.common.increase(label))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    width: BUTTON_WIDTH,
    height: layout.tapTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  typedValue: { flexDirection: 'row', alignItems: 'center' },
  // A line under it, so the number reads as something to tap and type.
  input: {
    minWidth: 56,
    minHeight: 36,
    padding: 0,
    borderBottomWidth: borderWidths.outline,
    borderBottomColor: colors.line,
  },
  inputInvalid: { borderBottomWidth: borderWidths.invalid, borderBottomColor: colors.error },
  value: {
    minWidth: 36,
    textAlign: 'center',
    ...textStyles.value,
  },
});
