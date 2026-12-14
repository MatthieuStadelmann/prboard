import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SessionSummaries } from '@/components/SessionSummaries';
import type { Equipment } from '@/domain/lifts';
import type { LogSummary } from '@/services/logService';
import { strings } from '@/strings';
import { colors, textStyles } from '@/theme';

const copy = strings.liftDetail;

/**
 * The lift's newest logs, only the rows that exist. Lift detail leaves the section out
 * until the first log (section 7). "See all" opens History, only when there are older
 * logs.
 */
export const LastSessions = ({
  logs,
  equipment,
  onOpenLog,
  onSeeAll,
}: {
  logs: LogSummary[];
  equipment: Equipment;
  onOpenLog: (logId: string) => void;
  /** Set only when the lift has more logs than these. */
  onSeeAll?: () => void;
}) => (
  <View style={styles.section} testID="last-sessions">
    <View style={styles.titleLine}>
      <Text style={styles.title}>{copy.lastSessions}</Text>
      {onSeeAll && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.seeAllLabel}
          testID="see-all-sessions"
          hitSlop={10}
          onPress={onSeeAll}
        >
          <Text style={styles.seeAll}>{copy.seeAll}</Text>
        </Pressable>
      )}
    </View>
    <SessionSummaries
      logs={logs}
      equipment={equipment}
      onOpenLog={onOpenLog}
      testIDPrefix="session"
    />
  </View>
);

const styles = StyleSheet.create({
  section: { gap: 8 },
  titleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: textStyles.label,
  // An underlined mono link, like "Change" next to the 1RM.
  seeAll: { ...textStyles.label, color: colors.ink, textDecorationLine: 'underline' },
});
