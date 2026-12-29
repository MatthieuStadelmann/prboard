import { Pressable, StyleSheet, Text, TextInput, View, type ViewProps } from 'react-native';
import { MinusIcon, PlusIcon } from '@/components/icons';
import { useBorderColors } from '@/hooks/useBorderColors';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import {
  borderWidths,
  colors,
  layout,
  MAX_DISPLAY_FONT_SCALE,
  radius,
  space,
  textStyles,
} from '@/theme';
import { useHoldToStep } from './hooks/useHoldToStep';

// The buttons are 32 wide to keep three steppers on a row; the slop brings the
// touch area to 44 × 52, over the 44 pt (iOS) and 48 dp (Android) minimums.
const BUTTON_WIDTH = 32;
const HIT_SLOP_VERTICAL = { top: space.xs, bottom: space.xs };
// Sideways, up to a full tap target: the button is narrower than one.
const MISSING_WIDTH = layout.tapTarget - BUTTON_WIDTH;
const HIT_SLOP = { ...HIT_SLOP_VERTICAL, left: MISSING_WIDTH / 2, right: MISSING_WIDTH / 2 };
// Beside a typed value, only outwards: a tap on the number must open the number pad.
const TYPED_HIT_SLOP = {
  decrease: { ...HIT_SLOP_VERTICAL, left: MISSING_WIDTH },
  increase: { ...HIT_SLOP_VERTICAL, right: MISSING_WIDTH },
};

/**
 * − value +, for nudging a number (reps, sets, %, a set's weight). The buttons stop at
 * `min` / `max`. Holding a button keeps stepping (75 → 100 % without 25 taps).
 * `label` names the value for screen readers ("reps" → "Less reps"). With `typed`, the
 * value is a number-pad field too (a set's weight: 112.5 → 140 is one typing, not 55
 * taps), with a decimal key when `step` isn't whole; its text and checks belong to the caller. Without it, VoiceOver adjusts the
 * value with a swipe up or down. `size="display"` is the big-number version (the AMRAP
 * sheet's estimate): the value at the 1RM's size with its `unit`, outlined round buttons
 * at the row's ends. `isFixed` shows the value alone, the buttons' room kept, so the
 * value doesn't move when stepping starts (Set 1RM: a single is the 1RM itself).
 */
export const Stepper = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  display = String(value),
  unit,
  size = 'regular',
  isFixed = false,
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
  /** After the value, at the unit size of a big number: "kg". Display size only. */
  unit?: string;
  size?: 'regular' | 'display';
  isFixed?: boolean;
  typed?: {
    text: string;
    onChangeText: (text: string) => void;
    onBlur: () => void;
    /** The typed text was refused: the line under it turns to the error colour. */
    isInvalid?: boolean;
  };
  testID?: string;
}) => {
  const { stepBy, startStepping, stopStepping } = useHoldToStep({ value, onChange, min, max });
  const isDisplay = size === 'display';
  const { toBorderColor } = useBorderColors();
  const { iconSize } = useScaledIconSize(isDisplay ? 20 : 18);

  const canDecrease = value > min;
  const canIncrease = value < max;
  const button = (
    delta: number,
    isEnabled: boolean,
    suffix: keyof typeof TYPED_HIT_SLOP,
    a11yLabel: string,
  ) =>
    isFixed ? (
      <View style={isDisplay ? styles.displayButtonRoom : styles.button} />
    ) : (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        testID={testID && `${testID}-${suffix}`}
        disabled={!isEnabled}
        hitSlop={typed ? TYPED_HIT_SLOP[suffix] : HIT_SLOP}
        onPress={() => stepBy(delta)}
        onLongPress={() => startStepping(delta)}
        delayLongPress={350}
        onPressOut={stopStepping}
        style={({ pressed }) => [
          isDisplay
            ? [styles.displayButton, { borderColor: toBorderColor(colors.ink) }]
            : styles.button,
          pressed && styles.pressed,
        ]}
      >
        {delta < 0 ? (
          <MinusIcon size={iconSize} color={isEnabled ? colors.ink : colors.inactive} />
        ) : (
          <PlusIcon size={iconSize} color={isEnabled ? colors.ink : colors.inactive} />
        )}
      </Pressable>
    );

  // Without typing, VoiceOver gets one adjustable element ("reps, 5"; swipe up or down)
  // instead of three stops: −, a bare "5", +. A typed value keeps its own field.
  const adjustable: ViewProps = typed
    ? {}
    : isFixed
      ? { accessible: true, accessibilityLabel: label, accessibilityValue: { text: display } }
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
    <View style={[styles.row, isDisplay && styles.displayRow]} testID={testID} {...adjustable}>
      {button(-step, canDecrease, 'decrease', strings.common.decrease(label))}
      {typed ? (
        <View style={styles.typedValue}>
          <TextInput
            value={typed.text}
            onChangeText={typed.onChangeText}
            onBlur={typed.onBlur}
            keyboardType={Number.isInteger(step) ? 'number-pad' : 'decimal-pad'}
            selectTextOnFocus
            hitSlop={HIT_SLOP_VERTICAL}
            accessibilityLabel={label}
            testID={testID && `${testID}-value`}
            style={[
              styles.value,
              styles.input,
              {
                borderBottomColor: toBorderColor(typed.isInvalid ? colors.error : colors.inactive),
              },
              !Number.isInteger(step) && styles.decimalInput,
              typed.isInvalid && styles.inputInvalid,
            ]}
          />
        </View>
      ) : isDisplay ? (
        <Text
          style={styles.displayValue}
          maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
          testID={testID && `${testID}-value`}
        >
          {display}
          {unit ? <Text style={textStyles.bigNumberUnit}> {unit}</Text> : null}
        </Text>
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
    minHeight: 36,
    padding: 0,
    borderBottomWidth: borderWidths.outline,
  },
  // Room for "112.5".
  decimalInput: { minWidth: 56 },
  inputInvalid: { borderBottomWidth: borderWidths.invalid },
  value: {
    minWidth: 36,
    textAlign: 'center',
    ...textStyles.value,
  },
  displayRow: { alignSelf: 'stretch', justifyContent: 'space-between', gap: space.s },
  displayButton: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayButtonRoom: { width: layout.tapTarget, height: layout.tapTarget },
  displayValue: { ...textStyles.bigNumber, flexShrink: 1, textAlign: 'center' },
});
