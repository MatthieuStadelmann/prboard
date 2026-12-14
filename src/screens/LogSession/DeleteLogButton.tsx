import { Pressable, StyleSheet, Text } from 'react-native';
import { TrashIcon } from '@/components/icons';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, fonts, layout } from '@/theme';

/**
 * "Delete log" at the end of the edit form: a text button in error red with a trash icon,
 * not an outlined pill, so it doesn't read as one more field (section 4). Away from the
 * pinned Save, as in iOS Calendar and Contacts. The confirmation still guards it.
 */
export const DeleteLogButton = ({ onPress }: { onPress: () => void }) => {
  const { iconSize } = useScaledIconSize(18);
  return (
    <Pressable
      accessibilityRole="button"
      testID="delete-log"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <TrashIcon size={iconSize} color={colors.error} />
      <Text style={styles.label}>{strings.logSession.delete}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: layout.tapTarget,
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.6 },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.error },
});
