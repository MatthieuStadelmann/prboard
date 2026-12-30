import { Keyboard, Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { colors, layout, space } from '@/theme';

/**
 * What a bottom sheet holds, on its colour, clear of the grabber and the home indicator.
 *
 * @param style - Only for the gap, and other side margins than a screen's.
 * @param closesKeyboard - A tap outside the fields closes the number pad, which has no Done key.
 */
export const Sheet = ({
  children,
  style,
  closesKeyboard = false,
  collapsable,
  testID,
}: Pick<ViewProps, 'children' | 'style' | 'collapsable' | 'testID'> & {
  closesKeyboard?: boolean;
}) =>
  closesKeyboard ? (
    <Pressable
      style={[styles.sheet, style]}
      onPress={Keyboard.dismiss}
      accessible={false}
      testID={testID}
    >
      {children}
    </Pressable>
  ) : (
    <View style={[styles.sheet, style]} collapsable={collapsable} testID={testID}>
      {children}
    </View>
  );

const styles = StyleSheet.create({
  sheet: {
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.sheet,
  },
});
