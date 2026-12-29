import type { ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useBorderColors } from '@/hooks/useBorderColors';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { borderWidths, colors, layout, radius } from '@/theme';

/** A round outlined button in a screen's top bar: back, the lift settings, the app settings. */
export const RoundIconButton = ({
  Icon,
  label,
  testID,
  onPress,
}: {
  Icon: ComponentType<{ size: number }>;
  label: string;
  testID: string;
  onPress: () => void;
}) => {
  const { iconSize } = useScaledIconSize(20);
  const { toBorderColor } = useBorderColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: toBorderColor(colors.ink) },
        pressed && styles.pressed,
      ]}
    >
      <Icon size={iconSize} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
});
