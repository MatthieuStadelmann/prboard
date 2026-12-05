import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RecordBadge } from '@/components/RecordBadge';
import type { Equipment } from '@/domain/lifts';
import { formatDay, formatSet } from '@/format';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, fonts, textStyles } from '@/theme';

const copy = strings.liftDetail;

/**
 * The lift's newest logs: date · note (one line), the badge, the log's set. Only the
 * rows that exist; none → "No sessions yet" (section 7).
 */
export const LastSessions = ({
  logs,
  equipment,
  onOpenLog,
}: {
  logs: LogSummary[];
  equipment: Equipment;
  onOpenLog?: (logId: string) => void;
}) => (
  <View style={styles.section}>
    <Text style={styles.title}>{copy.lastSessions}</Text>
    {logs.length === 0 ? (
      <Text style={styles.empty} testID="no-sessions">
        {copy.noSessions}
      </Text>
    ) : (
      <View style={styles.card}>
        {logs.map((log, index) => (
          <Pressable
            key={log.id}
            accessibilityRole="button"
            testID={`session-${index}`}
            onPress={onOpenLog && (() => onOpenLog(log.id))}
            style={({ pressed }) => [
              styles.row,
              index < logs.length - 1 && styles.divider,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.dayAndNote} numberOfLines={1}>
              {formatDay(log.date)}
              {log.note !== '' && (
                <Text style={styles.note}>{`${strings.common.separator}${log.note}`}</Text>
              )}
            </Text>
            <View style={styles.result}>
              {log.recordReps === 1 ? (
                <RecordBadge reps={1} label={copy.pr} testID={`session-${index}-pr`} />
              ) : log.recordReps !== null ? (
                <RecordBadge
                  reps={log.recordReps}
                  label={copy.repRecord(log.recordReps)}
                  testID={`session-${index}-rep-record`}
                />
              ) : null}
              <Text style={styles.set} testID={`session-${index}-set`}>
                {formatSet(log.set, equipment)}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: 8 },
  title: textStyles.label,
  empty: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 18,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 38 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  pressed: { opacity: 0.6 },
  // The date is mono like every date; the note is the user's own words, so General Sans.
  dayAndNote: { flex: 1, fontFamily: fonts.mono, fontSize: 14, color: colors.ink },
  note: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },
  result: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  set: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
});
