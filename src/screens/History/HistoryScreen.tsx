import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { ReadFailure } from '@/components/ReadFailure';
import { SessionSummaries } from '@/components/SessionSummaries';
import { formatMonth } from '@/format';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import { useLiftHistory } from './hooks/useLiftHistory';

const copy = strings.history;

/**
 * Every log of one lift, newest first, under month headers; a row opens the log to edit
 * or delete it (section 7). Opened by "See all" on the lift detail.
 */
export const HistoryScreen = ({ route }: StaticScreenProps<{ liftId: string }>) => {
  const { liftId } = route.params;
  const navigation = useNavigation();
  const { lift, months, hasFailed, retry } = useLiftHistory(liftId);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift || !months) return <SafeAreaView style={styles.screen} />;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <BackButton />
        <View style={styles.titleColumn}>
          <Text style={textStyles.label}>{copy.eyebrow}</Text>
          <Text style={textStyles.headerTitle} numberOfLines={2}>
            {strings.lifts.names[lift.key]}
          </Text>
        </View>
      </View>

      {/* A FlatList draws only the months on screen, so years of logs open fast. */}
      <FlatList
        data={months}
        keyExtractor={({ month }) => month}
        contentContainerStyle={styles.content}
        renderItem={({ item, index }) => (
          <View style={styles.month}>
            <Text style={styles.monthTitle} testID={`history-month-${index}`}>
              {formatMonth(item.month)}
            </Text>
            <SessionSummaries
              logs={item.logs}
              equipment={lift.equipment}
              onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
              testIDPrefix={`history-${index}`}
            />
          </View>
        )}
        // Deleting logs from here can leave none.
        ListEmptyComponent={
          <Text style={styles.empty} testID="history-empty">
            {strings.liftDetail.noSessions}
          </Text>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 16,
    paddingHorizontal: layout.screenPadding,
    minHeight: 68,
  },
  titleColumn: { flex: 1, gap: 2 },
  content: { gap: 20, paddingTop: 16, paddingHorizontal: layout.screenPadding, paddingBottom: 20 },
  month: { gap: 8 },
  // Same voice as "Last sessions" on the lift detail.
  monthTitle: textStyles.label,
  empty: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted },
});
