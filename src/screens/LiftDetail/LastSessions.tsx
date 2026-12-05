import { Pressable, StyleSheet, Text, View } from 'react-native';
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
                <Text style={[styles.badge, styles.prBadge]} testID={`session-${index}-pr`}>
                  {copy.pr}
                </Text>
              ) : log.recordReps !== null ? (
                <Text
                  style={[
                    styles.badge,
                    styles.repRecordBadge,
                    { backgroundColor: colors.repRecord[log.recordReps] },
                  ]}
                  testID={`session-${index}-rep-record`}
                >
                  {copy.repRecord(log.recordReps)}
                </Text>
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
  badge: {
    fontFamily: fonts.mono,
    fontSize: 12,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  // Filled marker red: the one place a session row says "this was a PR".
  prBadge: { color: colors.board, backgroundColor: colors.pr },
  // A rep record (2RM, 3RM, 5RM): the same pill, its colour per rep count (theme).
  repRecordBadge: { color: colors.board },
  set: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
});
