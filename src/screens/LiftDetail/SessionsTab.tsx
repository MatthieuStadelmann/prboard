import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { TrashIcon } from '@/components/icons';
import { LongPressMenu } from '@/components/LongPressMenu';
import type { Equipment } from '@/domain/lifts';
import { formatDay, formatMonth } from '@/format';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { space, textStyles } from '@/theme';
import { fadeIn, fadeOut, rowsMove } from '@/utils/listMotion';
import { useOneOpenSwipe } from './hooks/useOneOpenSwipe';
import { SessionSummaries } from './SessionSummaries';
import { SessionSummary } from './SessionSummary';
import type { MonthOfLogs } from './utils/groupLogsByMonth';

/**
 * Every log of the lift, newest first, under month headers with the year (section 7). A row
 * opens the log to edit it; swiping it left or a long-press deletes it. Rows are numbered across the months
 * (`session-0` is the newest).
 */
export const SessionsTab = ({
  months,
  equipment,
  highlightedLogId,
  onOpenLog,
  onDeleteLog,
}: {
  months: MonthOfLogs<LogSummary>[];
  equipment: Equipment;
  /** The log just saved, highlighted once. */
  highlightedLogId: string | null;
  onOpenLog: (logId: string) => void;
  /** Asks before deleting. */
  onDeleteLog: (logId: string) => void;
}) => {
  const [menu, setMenu] = useState<{ log: LogSummary; frame: RowFrame } | null>(null);
  const { trackOpenRow } = useOneOpenSwipe();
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
    // Deleting a log closes its gap; opening or leaving the tab doesn't animate.
    <LayoutAnimationConfig skipEntering skipExiting>
      <View style={styles.months}>
        {months.map(({ month, logs }, index) => (
          <Animated.View
            key={month}
            layout={rowsMove}
            entering={fadeIn}
            exiting={fadeOut}
            style={styles.month}
          >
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
              firstIndex={firstIndexes[index]}
              highlightedLogId={highlightedLogId}
              onOpenLog={onOpenLog}
              onOpenMenu={(log, frame) => setMenu({ log, frame })}
              onSwipeOpen={trackOpenRow}
              onDeleteLog={onDeleteLog}
            />
          </Animated.View>
        ))}
      </View>
      {menu && (
        <LongPressMenu
          frame={menu.frame}
          label={formatDay(menu.log.date)}
          action={{
            label: strings.logSession.delete,
            Icon: TrashIcon,
            isDestructive: true,
            onPress: () => {
              setMenu(null);
              onDeleteLog(menu.log.id);
            },
            testID: 'session-menu-delete',
          }}
          onClose={() => setMenu(null)}
          testID="session-menu"
        >
          <SessionSummary log={menu.log} equipment={equipment} testID="session-menu-row" />
        </LongPressMenu>
      )}
    </LayoutAnimationConfig>
  );
};

const styles = StyleSheet.create({
  // As far below the tabs as the months are apart.
  months: { gap: space.xxl, paddingTop: space.s },
  month: { gap: space.s },
  monthTitle: textStyles.label,
  empty: textStyles.bodySmall,
});
