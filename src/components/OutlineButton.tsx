import { Pressable, StyleSheet, Text } from 'react-native';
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
}) => (
  <Pressable
    accessibilityRole="button"
    testID={testID}
    onPress={onPress}
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
  >
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  label: textStyles.strongSmall,
});
