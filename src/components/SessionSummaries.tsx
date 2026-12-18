import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { RecordBadge } from '@/components/RecordBadge';
import type { Equipment } from '@/domain/lifts';
import { formatDayOfMonth, formatSet, formatShortMonth } from '@/format';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { borderWidths, colors, layout, radius, space, textStyles } from '@/theme';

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
 * A month of logs on white, one row each (section 7, canvas "PR Board — Lift detail
 * tabs", H3): the date as a column ("27" over "Nov"), the log's set big with the note
 * under it, the record's pill on the right.
 *
 * @param testIDPrefix - Row `n` gets `${testIDPrefix}-${n}`, its badge, set and AMRAP
 *   marker `…-pr`, `…-rep-record`, `…-set`, `…-amrap`.
 * @param firstIndex - `n` of the first row, so rows are numbered across several months.
 * @param highlightedLogId - The log just saved: its row is highlighted, then fades.
 */
export const SessionSummaries = ({
  logs,
  equipment,
  onOpenLog,
  testIDPrefix,
  firstIndex = 0,
  highlightedLogId,
}: {
  logs: LogSummary[];
  equipment: Equipment;
  onOpenLog: (logId: string) => void;
  testIDPrefix: string;
  firstIndex?: number;
  highlightedLogId?: string | null;
}) => (
  <View style={styles.list}>
    {logs.map((log, index) => {
      const testID = `${testIDPrefix}-${firstIndex + index}`;
      return (
        <Pressable
          key={log.id}
          accessibilityRole="button"
          testID={testID}
          onPress={() => onOpenLog(log.id)}
          style={({ pressed }) => [
            styles.row,
            index < logs.length - 1 && styles.divider,
            pressed && styles.pressed,
          ]}
        >
          {log.id === highlightedLogId && <SavedHighlight />}
          <View style={styles.date}>
            <Text style={textStyles.dayOfMonth}>{formatDayOfMonth(log.date)}</Text>
            <Text style={textStyles.labelSmall}>{formatShortMonth(log.date)}</Text>
          </View>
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
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  // An ink rule under the month's name, then the rows on the white screen.
  list: { borderTopWidth: borderWidths.hairline, borderTopColor: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m },
  divider: { borderBottomWidth: borderWidths.hairline, borderBottomColor: colors.line },
  pressed: { backgroundColor: colors.surface },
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
