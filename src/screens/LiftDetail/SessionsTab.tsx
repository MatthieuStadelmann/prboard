import { StyleSheet, Text, View } from 'react-native';
import { SessionSummaries } from '@/components/SessionSummaries';
import type { Equipment } from '@/domain/lifts';
import { formatMonth } from '@/format';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import type { MonthOfLogs } from './utils/groupLogsByMonth';

/**
 * Every log of the lift, newest first, under month headers with the year; a row opens
 * the log to edit or delete it (section 7). Rows are numbered across the months
 * (`session-0` is the newest).
 */
export const SessionsTab = ({
  months,
  equipment,
  highlightedLogId,
  onOpenLog,
}: {
  months: MonthOfLogs<LogSummary>[];
  equipment: Equipment;
  /** The log just saved, highlighted once. */
  highlightedLogId: string | null;
  onOpenLog: (logId: string) => void;
}) => {
  if (months.length === 0) {
    return (
      <Text style={styles.empty} testID="sessions-empty">
        {strings.liftDetail.noSessions}
      </Text>
    );
  }
  const firstIndexes = months.map((_, index) =>
    months.slice(0, index).reduce((count, month) => count + month.logs.length, 0),
  );
  return (
    <View style={styles.months}>
      {months.map(({ month, logs }, index) => (
        <View key={month} style={styles.month}>
          <Text
            style={styles.monthTitle}
            accessibilityRole="header"
            testID={`sessions-month-${index}`}
          >
            {formatMonth(month)}
          </Text>
          <SessionSummaries
            logs={logs}
            equipment={equipment}
            onOpenLog={onOpenLog}
            testIDPrefix="session"
            firstIndex={firstIndexes[index]}
            highlightedLogId={highlightedLogId}
          />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  // As far below the tabs as the months are apart.
  months: { gap: space.xxl, paddingTop: space.s },
  month: { gap: space.s },
  monthTitle: textStyles.label,
  empty: textStyles.bodySmall,
});
