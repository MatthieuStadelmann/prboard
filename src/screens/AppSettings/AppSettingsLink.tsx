import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import { colors, layout, space, textStyles } from '@/theme';

export const AppSettingsLink = ({
  label,
  destination,
  url,
  testID,
}: {
  label: string;
  destination: string;
  url: string;
  testID: string;
}) => (
  <Pressable
    accessibilityRole="link"
    testID={testID}
    // iOS rejects a mailto: link on a phone without a mail app; the row shows the address.
    onPress={() => Linking.openURL(url).catch(() => undefined)}
    style={({ pressed }) => [styles.link, pressed && styles.pressed]}
  >
    <Text style={styles.label}>{label}</Text>
    <Text style={textStyles.label}>{destination}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.m,
    minHeight: layout.tapTarget,
    paddingVertical: space.s,
    paddingHorizontal: layout.screenPadding,
  },
  pressed: { backgroundColor: colors.control },
  label: { ...textStyles.strong, flexShrink: 1 },
});
