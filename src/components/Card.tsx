import type { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, space } from '@/theme';

/**
 * The grey card the lists and tables sit in: the Lifts list, Last sessions,
 * History's months, the % table, Log session's sets, Lift detail's empty states, the AMRAP sheet's estimate.
 *
 * @param style - Only for padding and gap (the % table and the empty states have more room).
 */
export const Card = ({
  children,
  style,
  testID,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) => (
  <View style={[styles.card, style]} testID={testID}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: space.xxs,
    paddingHorizontal: space.l,
  },
});
