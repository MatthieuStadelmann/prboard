import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet } from 'react-native';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius } from '@/theme';
import { ChevronLeftIcon } from './icons';

/** The round outlined back button of every pushed screen. */
export const BackButton = ({ label = strings.common.back }: { label?: string }) => {
  const navigation = useNavigation();
  const { iconSize } = useScaledIconSize(20);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID="back"
      onPress={() => navigation.goBack()}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <ChevronLeftIcon size={iconSize} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.pill,
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
});
