import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { RecordBadge } from '@/components/RecordBadge';
import type { Equipment } from '@/domain/lifts';
import { formatDay, formatDayOfMonth, formatSet } from '@/format';
import { type RowFrame, useLongPressFrame } from '@/hooks/useLongPressFrame';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, divider, layout, radius, space, textStyles } from '@/theme';

const copy = strings.sessionSummaries;

// The saved row shows at once, then fades (section 7).
const HIGHLIGHT_HOLD_MS = 600;
const HIGHLIGHT_FADE_MS = 1200;

/** Behind the row of a log just saved: a darker grey that fades out once. */
const SavedHighlight = () => {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: 0,
      delay: HIGHLIGHT_HOLD_MS,
      duration: HIGHLIGHT_FADE_MS,
      useNativeDriver: true,
    });
    fade.start();
    return () => fade.stop();
  }, [opacity]);
  return <Animated.View pointerEvents="none" style={[styles.highlight, { opacity }]} />;
};

/**
 * One log on Sessions (section 7, canvas "PR Board — Lift detail tabs", H3): the day as a
 * column ("27"; the month is the header above), the log's set big with the note under it,
 * the record's pill on the right. Opaque, edge to edge in its card: "Delete" waits behind
 * it. Without handlers it's a still copy (the one the long-press menu lifts above the scrim).
 *
 * @param testID - The badge, set and AMRAP marker get `…-pr`, `…-rep-record`, `…-set`, `…-amrap`.
 */
export const SessionSummary = ({
  log,
  equipment,
  isHighlighted = false,
  hasDivider = false,
  onPress,
  onLongPress,
  onDelete,
  testID,
}: {
  log: LogSummary;
  equipment: Equipment;
  /** The log just saved: highlighted, then fades. */
  isHighlighted?: boolean;
  hasDivider?: boolean;
  onPress?: () => void;
  /** Gets where the row sits on screen, to lift it and open the menu under it. */
  onLongPress?: (frame: RowFrame) => void;
  /** VoiceOver's "Delete log" action. */
  onDelete?: () => void;
  testID: string;
}) => {
  const { rowRef, openMenu } = useLongPressFrame(onLongPress);
  return (
    <Pressable
      ref={rowRef}
      accessibilityRole="button"
      accessibilityActions={
        onDelete ? [{ name: 'delete', label: strings.logSession.delete }] : undefined
      }
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'delete') onDelete?.();
      }}
      testID={testID}
      onPress={onPress}
      onLongPress={openMenu}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.content, hasDivider && styles.divider]}>
        {isHighlighted && <SavedHighlight />}
        <Text style={[textStyles.dayOfMonth, styles.date]} accessibilityLabel={formatDay(log.date)}>
          {formatDayOfMonth(log.date)}
        </Text>
        <View style={styles.body}>
          <View style={styles.setLine}>
            <Text style={textStyles.value} testID={`${testID}-set`}>
              {formatSet(log.set, equipment)}
            </Text>
            {log.set.isAmrap && (
              <Text style={textStyles.labelSmall} testID={`${testID}-amrap`}>
                {copy.amrap}
              </Text>
            )}
          </View>
          {log.note !== '' && (
            <Text style={textStyles.bodySmall} numberOfLines={1}>
              {log.note}
            </Text>
          )}
        </View>
        {log.recordReps === 1 ? (
          <RecordBadge
            reps={1}
            label={copy.pr}
            accessibilityLabel={copy.prLabel}
            testID={`${testID}-pr`}
          />
        ) : log.recordReps !== null ? (
          <RecordBadge
            reps={log.recordReps}
            label={copy.repRecord(log.recordReps)}
            accessibilityLabel={copy.repRecordLabel(log.recordReps)}
            testID={`${testID}-rep-record`}
          />
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { paddingHorizontal: space.l, backgroundColor: colors.card },
  pressed: { backgroundColor: colors.surface },
  content: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m },
  divider,
  // A little past the row's edges, so the words don't touch the highlight's.
  highlight: {
    ...StyleSheet.absoluteFill,
    left: -space.s,
    right: -space.s,
    borderRadius: radius.field,
    backgroundColor: colors.surface,
  },
  date: { minWidth: layout.dateColumnWidth },
  body: { flex: 1, gap: space.xxs },
  // "95 × 9 AMRAP": the marker after the set it describes (section 4).
  setLine: { flexDirection: 'row', alignItems: 'baseline', gap: space.s },
});
