import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, ScrollView, StyleSheet, Text } from 'react-native';
import { strings } from '@/strings';
import { colors, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';

// Enough copies to fill the widest phone with room to scroll one away.
const COPIES = 6;
// Slow enough to read in passing.
const POINTS_PER_SECOND = 40;

/** On until we hear otherwise: iOS Reduce Motion, and Android's "Remove animations". */
const useReduceMotion = () => {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReduceMotionEnabled);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setIsReduceMotionEnabled,
    );
    return () => subscription.remove();
  }, []);
  return isReduceMotionEnabled;
};

/**
 * The red band across the top of the PR sheet: "New PR · Back Squat ·" scrolling by, like
 * the board at the box when someone writes a PR. Still with Reduce Motion on. Hidden from
 * VoiceOver: the sheet's heading says the same.
 */
export const PrMarquee = ({ text }: { text: string }) => {
  const isReduceMotionEnabled = useReduceMotion();
  const [copyWidth, setCopyWidth] = useState(0);
  // State, not a ref: made once and read while rendering.
  const [offset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (copyWidth === 0 || isReduceMotionEnabled) return;
    // One copy scrolls away, then the loop jumps back to an identical frame.
    const loop = Animated.loop(
      Animated.timing(offset, {
        toValue: -copyWidth,
        duration: (copyWidth / POINTS_PER_SECOND) * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      offset.setValue(0);
    };
  }, [copyWidth, isReduceMotionEnabled, offset]);

  const phrase = text + strings.common.separator;
  return (
    // A horizontal ScrollView (not scrollable) lets the copies be as wide as their text: in
    // a plain row each one is measured against the band and a long phrase gets cut ("…").
    <ScrollView
      horizontal
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      style={styles.band}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="pr-marquee"
    >
      <Animated.View style={[styles.track, { transform: [{ translateX: offset }] }]}>
        {Array.from({ length: COPIES }, (_, index) => (
          <Text
            key={index}
            style={styles.text}
            maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
            onLayout={
              index === 0 ? (event) => setCopyWidth(event.nativeEvent.layout.width) : undefined
            }
          >
            {phrase}
          </Text>
        ))}
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  band: { flexGrow: 0, backgroundColor: colors.pr },
  track: { flexDirection: 'row', paddingVertical: space.s },
  text: { ...textStyles.headerTitle, color: colors.paper },
});
