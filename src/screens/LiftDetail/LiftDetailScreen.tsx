import { StaticScreenProps, useNavigation, useRoute } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import type { BarKg } from '@/domain/plates';
import { useDeleteLog } from '@/hooks/useDeleteLog';
import { colors } from '@/theme';
import { useLiftDetailTab } from './hooks/useLiftDetailTab';
import { useLiftDetailReads } from './hooks/useLiftDetailReads';
import { LiftDetailView } from './LiftDetailView';
import { MovementTab } from './MovementTab';

/** Lift detail: wires its reads and navigation to `LiftDetailView`. */
export const LiftDetailScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  /** Set by Log session after a save: Lift detail opens Sessions on that log. */
  savedLogId?: string;
  /** Set by the lift settings sheet once a bar is saved: shown before the next read. */
  chosenBarKg?: BarKg;
}>) => {
  const { liftId, savedLogId, chosenBarKg } = route.params;
  const navigation = useNavigation();
  const { key: routeKey } = useRoute();
  const { lift: readLift, months, logCount, hasFailed, retry } = useLiftDetailReads(liftId);
  // The 1RM may go back with the log that set it, so the lift is read again too.
  const { confirmDelete } = useDeleteLog({ onDeleted: retry });
  const { tab, pickTab, highlightedLogId } = useLiftDetailTab(savedLogId);
  const lift = readLift && chosenBarKg ? { ...readLift, chosenBarKg } : readLift;

  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift || !months) return <SafeAreaView style={styles.screen} />;
  const liftKey = lift.key;

  return (
    <SafeAreaView style={styles.screen}>
      <LiftDetailView
        lift={lift}
        months={months}
        logCount={logCount}
        tab={tab}
        movementTab={<MovementTab liftKey={liftKey} />}
        highlightedLogId={highlightedLogId}
        onPickTab={pickTab}
        onBack={() => navigation.goBack()}
        onOpenSettings={() =>
          navigation.navigate('LiftSettings', { liftId, liftDetailKey: routeKey })
        }
        onSetOneRepMax={() =>
          navigation.navigate('SetOneRepMax', {
            liftId,
            liftKey,
            bodyweightKg: lift.bodyweightKg,
          })
        }
        onLogSession={() => navigation.navigate('LogSession', { liftId })}
        onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
        onDeleteLog={confirmDelete}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
