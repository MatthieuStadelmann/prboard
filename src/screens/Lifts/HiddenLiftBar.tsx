import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { colors, floatingShadow, layout, radius, space, textStyles } from '@/theme';
import { fadeIn, fadeOut, riseIn } from './utils/listMotion';

const copy = strings.lifts.list;

/**
 * Canvas "PR Board — Edit lifts at scale", artboard H3: the ink bar after a hide,
 * "Strict Press hidden" and Undo, floating over the bottom of the list.
 */
export const HiddenLiftBar = ({ liftName, onUndo }: { liftName: string; onUndo: () => void }) => {
  const insets = useSafeAreaInsets();
  const isReduceMotionOn = useReducedMotion();
  return (
    <Animated.View
      entering={isReduceMotionOn ? fadeIn : riseIn}
      exiting={fadeOut}
      style={[styles.bar, { bottom: insets.bottom + space.l }]}
      accessibilityLiveRegion="polite"
      testID="hidden-lift-bar"
    >
      <Text style={styles.text}>{copy.hidden(liftName)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.undoLabel(liftName)}
        testID="undo-hide"
        onPress={onUndo}
        style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
      >
        <Text style={styles.undoText}>{copy.undo}</Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    paddingLeft: space.l,
    paddingRight: space.xs,
    paddingVertical: space.xs,
    borderRadius: radius.field,
    backgroundColor: colors.ink,
    ...floatingShadow,
  },
  text: { ...textStyles.strongSmall, color: colors.paper, flexShrink: 1 },
  undo: {
    minHeight: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.m,
  },
  pressed: { opacity: 0.6 },
  undoText: { ...textStyles.strongSmall, color: colors.paper, textDecorationLine: 'underline' },
});
