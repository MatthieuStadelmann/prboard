import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { PlusIcon } from '@/components/icons';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, layout, radius, space, textStyles } from '@/theme';

/**
 * Canvas "PR Board — Edit lifts at scale", artboard B1: "+ Add lift" after the lifts, a
 * card like theirs. Shown only while a lift is hidden (section 7).
 */
export const AddLiftButton = ({ onPress }: { onPress: () => void }) => {
  const { iconSize } = useScaledIconSize(24);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={strings.lifts.list.addLiftHint}
      testID="add-lift"
      onPress={onPress}
      android_ripple={{ color: colors.surface }}
      style={({ pressed }) => [styles.card, pressed && Platform.OS === 'ios' && styles.pressed]}
    >
      <PlusIcon size={iconSize} color={colors.ink} />
      <Text style={textStyles.strong}>{strings.lifts.list.addLift}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: layout.liftCardMinHeight,
    paddingVertical: space.m,
    paddingHorizontal: space.l,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.6 },
});
