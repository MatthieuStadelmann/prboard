import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { colors, space, textStyles } from '@/theme';
import { ExclamationCircleIcon } from './icons';

/**
 * Why a typed value was refused, under its field: an icon and the reason, in the error
 * colour (red is for PRs). Screen readers hear it when it appears or changes: a live
 * region on Android, an announcement on iOS, queued so it doesn't cut off the typing.
 */
export const TypedValueErrorMessage = ({
  message,
  testID,
}: {
  message: string;
  testID: string;
}) => {
  const { iconSize } = useScaledIconSize(18);
  useEffect(() => {
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
    }
  }, [message]);
  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <ExclamationCircleIcon size={iconSize} color={colors.error} testID={`${testID}-icon`} />
      <Text style={styles.message} testID={testID}>
        {message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingBottom: space.s },
  message: { ...textStyles.error, flexShrink: 1 },
});
