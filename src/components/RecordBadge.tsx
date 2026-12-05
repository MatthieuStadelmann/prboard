import { StyleSheet, Text } from 'react-native';
import type { RepRecordCount } from '@/domain/prDetection';
import { colors, fonts } from '@/theme';

/**
 * A record's pill: marker red for the PR (1 rep), one marker colour per rep record
 * (2RM, 3RM, 5RM; brand.md). On Last sessions ("5RM PR") and the Lifts list
 * ("New 3RM 125").
 */
export const RecordBadge = ({
  reps,
  label,
  testID,
}: {
  reps: 1 | RepRecordCount;
  label: string;
  testID?: string;
}) => (
  <Text
    style={[styles.badge, { backgroundColor: reps === 1 ? colors.pr : colors.repRecord[reps] }]}
    testID={testID}
  >
    {label}
  </Text>
);

const styles = StyleSheet.create({
  badge: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.board,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: 'hidden',
  },
});
