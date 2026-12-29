import { type ReactNode, useRef, useState } from 'react';
import {
  type ColorValue,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { colors, layout, space, textStyles } from '@/theme';

/**
 * Swipe a row left and one action waits behind it, as in iOS lists: "Hide" behind a lift's
 * card (canvas "PR Board — Edit lifts at scale", B1), "Delete" behind a session. When it
 * isn't enabled nothing is behind the row, but the swipe is still caught, so it doesn't fall
 * through as a tap that opens the row. Hidden from VoiceOver while the row covers it: the
 * row has its own action for it.
 *
 * @param color - Behind the row: ink, or error red when the action deletes.
 * @param onWillOpen - Gets the way to close the row again, for a list that keeps one open.
 * @param style - Only for the row's shape (a card's round corners).
 */
export const SwipeAction = ({
  label,
  color,
  isEnabled = true,
  onPress,
  onWillOpen,
  style,
  testID,
  children,
}: {
  label: string;
  color: ColorValue;
  isEnabled?: boolean;
  onPress: () => void;
  onWillOpen?: (close: () => void) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const swipeableRef = useRef<SwipeableMethods>(null);
  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      friction={2}
      overshootRight={false}
      rightThreshold={layout.swipeActionWidth / 2}
      containerStyle={[{ backgroundColor: color }, style]}
      onSwipeableWillOpen={() => onWillOpen?.(() => swipeableRef.current?.close())}
      onSwipeableOpen={() => setIsOpen(true)}
      onSwipeableClose={() => setIsOpen(false)}
      renderRightActions={
        isEnabled
          ? (_progress, _translation, swipeable) => (
              <Pressable
                accessibilityRole="button"
                accessibilityElementsHidden={!isOpen}
                importantForAccessibility={isOpen ? 'auto' : 'no-hide-descendants'}
                testID={testID}
                onPress={() => {
                  swipeable.close();
                  onPress();
                }}
                style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              >
                <Text style={styles.label}>{label}</Text>
              </Pressable>
            )
          : undefined
      }
    >
      {children}
    </ReanimatedSwipeable>
  );
};

const styles = StyleSheet.create({
  action: {
    minWidth: layout.swipeActionWidth,
    paddingHorizontal: space.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  label: { ...textStyles.strongSmall, color: colors.paper },
});
