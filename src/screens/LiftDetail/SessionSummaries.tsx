import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card } from '@/components/Card';
import { SwipeAction } from '@/components/SwipeAction';
import type { Equipment } from '@/domain/lifts';
import type { RowFrame } from '@/hooks/useLongPressFrame';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors } from '@/theme';
import { fadeIn, fadeOut, rowsMove } from '@/utils/listMotion';
import { SessionSummary } from './SessionSummary';

/**
 * A month of logs in a grey card, one row each (section 7). A row opens its log; swiping it
 * left uncovers "Delete", a long-press opens its menu.
 *
 * @param firstIndex - Row `n` gets `session-${n}`, the "Delete" behind it
 *   `session-${n}-swipe-delete`; `n` counts on across the months.
 * @param highlightedLogId - The log just saved: its row is highlighted, then fades.
 */
export const SessionSummaries = ({
  logs,
  equipment,
  firstIndex,
  highlightedLogId,
  onOpenLog,
  onOpenMenu,
  onSwipeOpen,
  onDeleteLog,
}: {
  logs: LogSummary[];
  equipment: Equipment;
  firstIndex: number;
  highlightedLogId: string | null;
  onOpenLog: (logId: string) => void;
  onOpenMenu: (log: LogSummary, frame: RowFrame) => void;
  /** A row is sliding open; gets the way to close it again. */
  onSwipeOpen: (close: () => void) => void;
  onDeleteLog: (logId: string) => void;
}) => (
  <Card layout={rowsMove} style={styles.card}>
    {logs.map((log, index) => {
      const testID = `session-${firstIndex + index}`;
      return (
        <Animated.View key={log.id} layout={rowsMove} entering={fadeIn} exiting={fadeOut}>
          <SwipeAction
            label={strings.logSession.deleteConfirm.delete}
            color={colors.error}
            onPress={() => onDeleteLog(log.id)}
            onWillOpen={onSwipeOpen}
            testID={`${testID}-swipe-delete`}
          >
            <SessionSummary
              log={log}
              equipment={equipment}
              isHighlighted={log.id === highlightedLogId}
              hasDivider={index < logs.length - 1}
              onPress={() => onOpenLog(log.id)}
              onLongPress={(frame) => onOpenMenu(log, frame)}
              onDelete={() => onDeleteLog(log.id)}
              testID={testID}
            />
          </SwipeAction>
        </Animated.View>
      );
    })}
  </Card>
);

const styles = StyleSheet.create({
  // Rows run edge to edge, so the red behind them fills the card's round corners.
  card: { paddingVertical: 0, paddingHorizontal: 0, overflow: 'hidden' },
});
