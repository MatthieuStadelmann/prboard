import { StyleSheet, Text } from 'react-native';
import type { RepRecordCount } from '@/domain/prDetection';
import { borderWidths, colors, radius, space, textStyles } from '@/theme';

/**
 * A record's pill: filled marker red for the PR (1 rep), outlined ink for a rep record
 * (2RM, 3RM, 5RM; brand.md): the plates already bring the colours, and an outline never
 * reads as a plate. On session rows ("5RM PR").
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
    style={[styles.badge, reps === 1 ? styles.pr : styles.repRecord]}
    accessibilityLabel={accessibilityLabel}
    testID={testID}
  >
    {label}
  </Text>
);

const styles = StyleSheet.create({
  badge: {
    ...textStyles.labelSmall,
    // Both have an edge, so the PR and a rep record are the same height.
    borderWidth: borderWidths.hairline,
    borderRadius: radius.pill,
    paddingHorizontal: space.s,
    paddingVertical: space.xxs,
    overflow: 'hidden',
  },
  pr: { color: colors.paper, backgroundColor: colors.pr, borderColor: colors.pr },
  repRecord: { color: colors.ink, borderColor: colors.ink },
});
