import type { Ref } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  type PressableInstance,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, layout, radius, space } from '@/theme';

/**
 * A card on the Lifts list: a lift's card and "+ Add lift" under them. Grey, rounded,
 * a row; Android's press feedback is the ripple, iOS cards turn a step darker. Opaque,
 * never dimmed: swipe to hide keeps an ink "Hide" behind each card, and a see-through
 * card showed it on every tap.
 *
 * @param style - Only for how the row lays out its content (gap, justifyContent).
 */
export const LiftsListCard = ({
  style,
  ref,
  ...pressableProps
}: Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  ref?: Ref<PressableInstance>;
}) => (
  <Pressable
    {...pressableProps}
    ref={ref}
    android_ripple={{ color: colors.surface }}
    style={({ pressed }) => [
      styles.card,
      style,
      pressed && Platform.OS === 'ios' && styles.pressed,
    ]}
  />
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.liftCardMinHeight,
    paddingVertical: space.m,
    paddingHorizontal: space.l,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    // Keeps the Android ripple inside the rounded corners.
    overflow: 'hidden',
  },
  pressed: { backgroundColor: colors.surface },
});
