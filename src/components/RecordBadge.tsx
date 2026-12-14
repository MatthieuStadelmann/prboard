import { StyleSheet, Text } from 'react-native';
import type { RepRecordCount } from '@/domain/prDetection';
import { colors, radius, space, textStyles } from '@/theme';

/**
 * A record's pill: marker red for the PR (1 rep), one marker colour per rep record
 * (2RM, 3RM, 5RM; brand.md). On session rows ("5RM PR") and the Lifts list
 * ("3RM 125").
 */
export const RecordBadge = ({
  reps,
  label,
  accessibilityLabel,
  testID,
}: {
  reps: 1 | RepRecordCount;
  label: string;
  /** Spelled out for VoiceOver: "3-rep record", not "three R M". */
  accessibilityLabel: string;
  testID?: string;
}) => (
  <Text
    style={[styles.badge, { backgroundColor: reps === 1 ? colors.pr : colors.repRecord[reps] }]}
    accessibilityLabel={accessibilityLabel}
    testID={testID}
  >
    {label}
  </Text>
);

const styles = StyleSheet.create({
  badge: {
    ...textStyles.labelSmall,
    color: colors.board,
    borderRadius: radius.pill,
    paddingHorizontal: space.s,
    paddingVertical: space.xxs,
    overflow: 'hidden',
  },
});
