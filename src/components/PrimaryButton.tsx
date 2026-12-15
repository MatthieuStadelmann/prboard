import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, space, textStyles } from '@/theme';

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
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    testID={testID}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      disabled && styles.disabled,
      pressed && !disabled && styles.pressed,
    ]}
  >
    <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingVertical: space.m,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  disabled: { backgroundColor: colors.surface },
  label: { ...textStyles.strong, color: colors.paper },
  labelDisabled: { color: colors.muted },
});
