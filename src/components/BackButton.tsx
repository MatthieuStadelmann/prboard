import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { colors, layout } from '@/theme';
import { ChevronLeftIcon } from './icons';

/** The round outlined back button of every pushed screen. */
export const BackButton = ({ label = strings.common.back }: { label?: string }) => {
  const navigation = useNavigation();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID="back"
      onPress={() => navigation.goBack()}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <ChevronLeftIcon size={20} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
});
