import { Pressable, StyleSheet, Text } from 'react-native';
import { useBorderColors } from '@/hooks/useBorderColors';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';

/** The quiet button: an outlined pill ("Edit", "Set 1RM"). */
export const OutlineButton = ({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: toBorderColor(colors.ink) },
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  label: textStyles.strongSmall,
});
