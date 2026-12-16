import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SessionSummaries } from '@/components/SessionSummaries';
import { formatMonth } from '@/format';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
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
      <ScreenHeader
        eyebrow={copy.eyebrow}
        title={strings.lifts.names[lift.key]}
        onBack={() => navigation.goBack()}
      />

      {/* A FlatList draws only the months on screen, so years of logs open fast. */}
      <FlatList
        data={months}
        keyExtractor={({ month }) => month}
        contentContainerStyle={styles.content}
        renderItem={({ item, index }) => (
          <View style={styles.month}>
            <Text
              style={styles.monthTitle}
              accessibilityRole="header"
              testID={`history-month-${index}`}
            >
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
  screen: { flex: 1, backgroundColor: colors.paper },
  content: {
    gap: space.xl,
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: space.xl,
  },
  month: { gap: space.s },
  // Same voice as "Last sessions" on the lift detail.
  monthTitle: textStyles.label,
  empty: textStyles.bodySmall,
});
