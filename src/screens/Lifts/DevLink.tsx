import { Pressable, StyleSheet, Text } from 'react-native';
import { layout, textStyles } from '@/theme';

/** Local dev only (rendered under `__DEV__`): an underlined link under the Lifts list. */
export const DevLink = ({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID: string;
}) => (
  <Pressable onPress={onPress} style={styles.tapArea} accessibilityRole="button" testID={testID}>
    <Text style={styles.link}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  tapArea: { minHeight: layout.tapTarget, justifyContent: 'center', alignSelf: 'center' },
  link: { ...textStyles.label, textDecorationLine: 'underline' },
});
