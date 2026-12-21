import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  type CSSTransitionProperties,
  cubicBezier,
  useReducedMotion,
} from 'react-native-reanimated';
import { colors, motion, radius, space, textStyles } from '@/theme';

/** The pill sinks a little under the finger, label and all; with Reduce Motion it only dims. */
const pressTransition: CSSTransitionProperties = {
  transitionProperty: ['transform', 'opacity'],
  transitionDuration: `${motion.pressMs}ms`,
  transitionTimingFunction: cubicBezier(...motion.easeOut),
};

/** The full-width ink pill at the bottom of a screen: "Continue", "Save session". */
export const PrimaryButton = ({
  label,
  onPress,
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}) => {
  const isReduceMotionOn = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      testID={testID}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.button,
            pressTransition,
            disabled && styles.disabled,
            pressed && !disabled && styles.pressed,
            pressed && !disabled && !isReduceMotionOn && styles.pressedScale,
          ]}
        >
          <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingVertical: space.m,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1 }],
  },
  pressed: { opacity: 0.85 },
  pressedScale: { transform: [{ scale: motion.pressedScale }] },
  disabled: { backgroundColor: colors.surface },
  label: { ...textStyles.strong, color: colors.paper },
  labelDisabled: { color: colors.muted },
});
