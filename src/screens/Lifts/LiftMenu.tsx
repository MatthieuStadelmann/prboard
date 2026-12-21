import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { EyeOffIcon } from '@/components/icons';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import type { LiftOverview } from '@/services/liftService';
import { strings } from '@/strings';
import { colors, floatingShadow, layout, motion, radius, space, textStyles } from '@/theme';
import { LiftSummary } from './LiftSummary';
import type { LiftCardFrame } from './types';

/** The menu's width on the canvas; narrower cards (split screen) narrow it. */
const MENU_WIDTH = 250;
/** Room the menu needs under the card; less than that and it opens above it. */
const MENU_ROOM = 120;

/** The menu grows out of the card, from the edge it hangs on, while the scrim fades in. */
const menuEntrance = {
  animationName: {
    from: { opacity: 0, transform: [{ scale: motion.menuStartScale }] },
    to: { opacity: 1, transform: [{ scale: 1 }] },
  },
  animationDuration: motion.enterMs,
  animationTimingFunction: cubicBezier(...motion.easeOut),
} as const;

/**
 * Canvas "PR Board — Edit lifts at scale", artboard H2: a long-pressed lift lifted above
 * a scrim, with "Hide from list" under it. On the last lift on the list the item is
 * dimmed: one lift stays (section 7). Tapping the scrim or Android's back closes it.
 */
export const LiftMenu = ({
  lift,
  today,
  frame,
  canHide,
  onHide,
  onClose,
}: {
  lift: LiftOverview;
  /** The day the list was read, for the card's "Last 17 Dec". */
  today: string;
  frame: LiftCardFrame;
  canHide: boolean;
  onHide: () => void;
  onClose: () => void;
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const { iconSize } = useScaledIconSize(22);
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
        testID="lift-menu-scrim"
      />
      {/* The card, still, where it was: what the menu is about. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.liftedCard,
          { top: frame.y, left: frame.x, width: frame.width, minHeight: frame.height },
        ]}
      >
        <LiftSummary lift={lift} today={today} />
      </View>
      <Animated.View
        accessibilityRole="menu"
        accessibilityLabel={strings.lifts.names[lift.key]}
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
          accessibilityState={{ disabled: !canHide }}
          disabled={!canHide}
          testID="lift-menu-hide"
          onPress={onHide}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          <Text style={[textStyles.strong, !canHide && styles.dimmed]}>
            {strings.lifts.list.hideFromList}
          </Text>
          <EyeOffIcon size={iconSize} color={canHide ? colors.ink : colors.inactive} />
        </Pressable>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  liftedCard: { position: 'absolute', borderRadius: radius.card, ...floatingShadow },
  menu: {
    position: 'absolute',
    borderRadius: radius.field,
    backgroundColor: colors.paper,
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
  dimmed: { color: colors.inactive },
});
