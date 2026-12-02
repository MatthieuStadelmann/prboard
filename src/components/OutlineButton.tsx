import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, layout } from '@/theme';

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
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
});
