import { StyleSheet, Text } from 'react-native';
import type { RepRecordCount } from '@/domain/prDetection';
import { useBorderColors } from '@/hooks/useBorderColors';
import { borderWidths, colors, radius, space, textStyles } from '@/theme';

/**
 * A record's pill on a session row, in plain words like a tag: filled marker red for the
 * PR (1 rep), white with an ink edge for a rep record (2RM, 3RM, 5RM; brand.md).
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
}) => {
  const { toBorderColor } = useBorderColors();
  return (
    <Text
      style={[
        styles.badge,
        reps === 1 ? styles.pr : styles.repRecord,
        { borderColor: toBorderColor(reps === 1 ? colors.prBadge : colors.ink) },
      ]}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {label}
    </Text>
  );
};

const styles = StyleSheet.create({
  badge: {
    ...textStyles.bodySmall,
    // Both have an edge, so the PR and a rep record are the same height.
    borderWidth: borderWidths.hairline,
    borderRadius: radius.pill,
    paddingHorizontal: space.s,
    paddingVertical: space.xxs,
    overflow: 'hidden',
  },
  pr: {
    color: colors.onPrBadge,
    backgroundColor: colors.prBadge,
  },
  // White, so it stands out on the grey card (decided 2026-12-18).
  repRecord: { color: colors.ink, backgroundColor: colors.paper },
});
