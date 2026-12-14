import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useScaledIconSize } from '@/hooks/useScaledIconSize';
import { strings } from '@/strings';
import { colors, space, textStyles } from '@/theme';
import type { TypedWeightError } from '@/utils/typedWeightText';
import { ExclamationCircleIcon } from './icons';

/**
 * Why a typed weight was refused, under its field: an icon and the reason, in the error
 * colour (red is for PRs). Screen readers hear it when it appears or changes: a live
 * region on Android, an announcement on iOS, queued so it doesn't cut off the typing.
 */
export const TypedWeightErrorMessage = ({
  error,
  testID,
}: {
  error: TypedWeightError;
  testID: string;
}) => {
  const message = strings.typedWeight[error];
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
