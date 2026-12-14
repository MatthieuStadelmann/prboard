import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { RecordBadge } from '@/components/RecordBadge';
import type { Equipment } from '@/domain/lifts';
import { formatDay, formatSet } from '@/format';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, divider, space, textStyles } from '@/theme';

const copy = strings.sessionSummaries;

/**
 * A card of logs, one row each: date · note (one line), the badge, the log's set
 * (section 7). Last sessions on the lift detail and each month of History.
 *
 * @param testIDPrefix - Row `n` gets `${testIDPrefix}-${n}`, its badge, set and AMRAP
 *   marker `…-pr`, `…-rep-record`, `…-set`, `…-amrap`.
 */
export const SessionSummaries = ({
  logs,
  equipment,
  onOpenLog,
  testIDPrefix,
}: {
  logs: LogSummary[];
  equipment: Equipment;
  onOpenLog: (logId: string) => void;
  testIDPrefix: string;
}) => (
  <Card>
    {logs.map((log, index) => {
      const testID = `${testIDPrefix}-${index}`;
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
  // The date is mono like every date; the note is the user's own words, so General Sans.
  dayAndNote: { ...textStyles.labelLarge, flex: 1, color: colors.ink },
  note: textStyles.bodySmall,
  result: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  set: textStyles.strongSmall,
  // After the set it describes: "95 × 9 AMRAP", quiet like a label (section 4).
  amrap: textStyles.labelSmall,
});
