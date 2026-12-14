import type { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { borderWidths, colors, radius, space } from '@/theme';

/**
 * The outlined white card the lists and tables sit in: the Lifts list, Last sessions,
 * History's months, the % table, Log session's sets, Lift detail's empty states and AMRAP warning.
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
    borderWidth: borderWidths.outline,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: radius.card,
    paddingVertical: space.xxs,
    paddingHorizontal: space.l,
  },
});
