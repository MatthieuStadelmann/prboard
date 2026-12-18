import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { RecordBadge } from '@/components/RecordBadge';
import type { Equipment } from '@/domain/lifts';
import { formatDay, formatSet } from '@/format';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, divider, radius, space, textStyles } from '@/theme';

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
 * A card of logs, one row each: date · note (one line), the badge, the log's set
 * (section 7). Each month of Lift detail's Sessions tab.
 *
 * @param testIDPrefix - Row `n` gets `${testIDPrefix}-${n}`, its badge, set and AMRAP
 *   marker `…-pr`, `…-rep-record`, `…-set`, `…-amrap`.
 * @param firstIndex - `n` of the first row, so rows are numbered across several cards.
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
  <Card>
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
          <Text style={styles.dayAndNote} numberOfLines={1}>
            {formatDay(log.date)}
            {log.note !== '' && (
              <Text style={styles.note}>{`${strings.common.separator}${log.note}`}</Text>
            )}
          </Text>
          <View style={styles.result}>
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
            <Text style={styles.set} testID={`${testID}-set`}>
              {formatSet(log.set, equipment)}
            </Text>
            {log.set.isAmrap && (
              <Text style={styles.amrap} testID={`${testID}-amrap`}>
                {copy.amrap}
              </Text>
            )}
          </View>
        </Pressable>
      );
    })}
  </Card>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 38 },
  divider,
  pressed: { opacity: 0.6 },
  // A little into the card's padding, so the words don't touch its edge.
  highlight: {
    ...StyleSheet.absoluteFill,
    left: -space.s,
    right: -space.s,
    borderRadius: radius.field,
    backgroundColor: colors.surface,
  },
  // The date is mono like every date; the note is the user's own words, so Areal.
  dayAndNote: { ...textStyles.labelLarge, flex: 1, color: colors.ink },
  note: textStyles.bodySmall,
  result: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  set: textStyles.strongSmall,
  // After the set it describes: "95 × 9 AMRAP", quiet like a label (section 4).
  amrap: textStyles.labelSmall,
});
