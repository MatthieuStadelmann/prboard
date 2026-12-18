import { type ComponentRef, useRef, useState } from 'react';
import { Animated, type LayoutChangeEvent, ScrollView } from 'react-native';
import { space } from '@/theme';

/** How far before the tabs pin the one-line title starts to fade in. */
const FADE_DISTANCE = space.xxxl;

/**
 * Lift detail's scroll (section 7): once the title block has scrolled away and the
 * tabs pin, a one-line title ("Back Squat 140 kg") fades into the top bar. A tab picked
 * shows from the top, title included: Weights is rarely long enough to stay pinned, and
 * would otherwise open with its title cut.
 */
export const useCompactTitle = () => {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [scrollY] = useState(() => new Animated.Value(0));
  // Where the tabs sit in the scroll content: they pin when the scroll reaches it.
  const [tabsY, setTabsY] = useState(0);

  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
    useNativeDriver: true,
  });

  const compactTitleOpacity = scrollY.interpolate({
    inputRange: [Math.max(tabsY - FADE_DISTANCE, 0), Math.max(tabsY, 1)],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const onTabsLayout = (event: LayoutChangeEvent) => setTabsY(event.nativeEvent.layout.y);

  const scrollToTop = () => scrollRef.current?.scrollTo({ y: 0, animated: false });

  return { scrollRef, onScroll, onTabsLayout, compactTitleOpacity, scrollToTop };
};
