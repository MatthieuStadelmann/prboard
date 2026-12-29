import type { ComponentType, ReactNode } from 'react';
import {
  type ColorValue,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, floatingShadow, layout, motion, radius, space, textStyles } from '@/theme';

/** The menu's width on the canvas; narrower rows (split screen) narrow it. */
const MENU_WIDTH = 250;
/** Room the menu needs under the row; less than that and it opens above it. */
const MENU_ROOM = 120;

/** The menu grows out of the row, from the edge it hangs on, while the scrim fades in. */
const menuEntrance = {
  animationName: {
    from: { opacity: 0, transform: [{ scale: motion.menuStartScale }] },
    to: { opacity: 1, transform: [{ scale: 1 }] },
  },
  animationDuration: motion.enterMs,
  animationTimingFunction: cubicBezier(...motion.easeOut),
} as const;

/**
 * Canvas "PR Board — Edit lifts at scale", artboard H2: a long-pressed row lifted above a
 * scrim, with its one action under it, like an iOS context menu. Red when it deletes,
 * dimmed when it's disabled. Tapping the scrim or Android's back closes it.
 *
 * @param children - A still copy of the row: what the menu is about.
 * @param testID - The scrim gets `${testID}-scrim`.
 */
export const LongPressMenu = ({
  frame,
  label,
  action,
  onClose,
  testID,
  children,
}: {
  frame: RowFrame;
  /** What VoiceOver calls the menu: the row's name. */
  label: string;
  action: {
    label: string;
    Icon: ComponentType<{ size?: number; color?: ColorValue }>;
    isDestructive?: boolean;
    isDisabled?: boolean;
    onPress: () => void;
    testID: string;
  };
  onClose: () => void;
  testID: string;
  children: ReactNode;
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const { iconSize } = useScaledIconSize(22);
  const { Icon, isDestructive = false, isDisabled = false } = action;
  const actionColor = isDisabled ? colors.inactive : isDestructive ? colors.error : colors.ink;
  const opensAbove = frame.y + frame.height + MENU_ROOM > windowHeight;
  const menuPosition = opensAbove
    ? { bottom: windowHeight - frame.y + space.s }
    : { top: frame.y + frame.height + space.s };
  const isReduceMotionOn = useReducedMotion();

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.scrim}
        onPress={onClose}
        accessibilityLabel={strings.common.close}
        testID={`${testID}-scrim`}
      />
      {/* The row, still, where it was. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.liftedRow,
          { top: frame.y, left: frame.x, width: frame.width, minHeight: frame.height },
        ]}
      >
        <View style={styles.rowShape}>{children}</View>
      </View>
      <Animated.View
        accessibilityRole="menu"
        accessibilityLabel={label}
        style={[
          styles.menu,
          menuPosition,
          { left: frame.x, width: Math.min(MENU_WIDTH, frame.width) },
          !isReduceMotionOn && menuEntrance,
          !isReduceMotionOn && (opensAbove ? styles.growsUp : styles.growsDown),
        ]}
      >
        <Pressable
          accessibilityRole="menuitem"
          accessibilityState={{ disabled: isDisabled }}
          disabled={isDisabled}
          testID={action.testID}
          onPress={action.onPress}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          <Text style={[textStyles.strong, { color: actionColor }]}>{action.label}</Text>
          <Icon size={iconSize} color={actionColor} />
        </Pressable>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  liftedRow: { position: 'absolute', borderRadius: radius.card, ...floatingShadow },
  // Inside the shadow, which clipping would cut off.
  rowShape: { borderRadius: radius.card, overflow: 'hidden' },
  menu: {
    position: 'absolute',
    borderRadius: radius.field,
    backgroundColor: colors.sheet,
    overflow: 'hidden',
    ...floatingShadow,
  },
  item: {
    minHeight: layout.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    paddingVertical: space.s,
    paddingHorizontal: space.l,
  },
  growsDown: { transformOrigin: 'top left' },
  growsUp: { transformOrigin: 'bottom left' },
  pressed: { backgroundColor: colors.surface },
});
