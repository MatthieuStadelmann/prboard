import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { strings } from '@/strings';
import { colors, layout, radius, textStyles } from '@/theme';

/**
 * Canvas "PR Board — Edit lifts at scale", artboard B1: swipe a lift's card left and an
 * ink "Hide" waits behind it (ink, not red: nothing is deleted, section 7). Tapping it
 * hides the lift. On the last lift on the list nothing is behind the card, but the swipe
 * is still caught, so it doesn't fall through as a tap that opens the lift. Hidden from
 * VoiceOver while the card covers it: the card has its own "Hide" action.
 */
export const SwipeToHide = ({
  isEnabled,
  onHide,
  testID,
  children,
}: {
  isEnabled: boolean;
  onHide: () => void;
  testID?: string;
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ReanimatedSwipeable
      friction={2}
      overshootRight={false}
      rightThreshold={layout.swipeActionWidth / 2}
      containerStyle={styles.container}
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
                  onHide();
                }}
                style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              >
                <Text style={styles.label}>{strings.lifts.list.hide}</Text>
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
  // Ink behind the card, in its shape, so the swipe uncovers ink, not the white screen.
  container: { borderRadius: radius.card, backgroundColor: colors.ink, overflow: 'hidden' },
  action: {
    width: layout.swipeActionWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  label: { ...textStyles.strongSmall, color: colors.paper },
});
