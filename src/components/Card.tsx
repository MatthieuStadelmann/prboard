import type { ComponentProps, ReactNode } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors, radius, space } from '@/theme';

/**
 * The grey card the lists and tables sit in: the Lifts list, the
 * Sessions tab's months, the % table, Log session's sets, Lift detail's empty states, the AMRAP sheet's estimate.
 *
 * @param style - Only for padding and gap (the % table and the empty states have more room),
 *   clipping rows that slide, and a sheet's lighter grey (`colors.control`).
 * @param layout - How the card follows a row that leaves or joins it.
 */
export const Card = ({
  children,
  style,
  layout,
  testID,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  layout?: ComponentProps<typeof Animated.View>['layout'];
  testID?: string;
}) => (
  <Animated.View layout={layout} style={[styles.card, style]} testID={testID}>
    {children}
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: space.xxs,
    paddingHorizontal: space.l,
  },
});
