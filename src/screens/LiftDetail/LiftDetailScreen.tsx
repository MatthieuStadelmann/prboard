import { StackActions, StaticScreenProps, useNavigation } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import { useHideLift } from '@/hooks/useHideLift';
import { colors } from '@/theme';
import { useAmrapWarning } from './hooks/useAmrapWarning';
import { useLastSessions } from './hooks/useLastSessions';
import { useLiftDetails } from './hooks/useLiftDetails';
import { LiftDetailView } from './LiftDetailView';

/** Lift detail: reads the lift, its last logs and the AMRAP warning for `LiftDetailView`. */
export const LiftDetailScreen = ({ route }: StaticScreenProps<{ liftId: string }>) => {
  const { liftId } = route.params;
  const navigation = useNavigation();
  const liftRead = useLiftDetails(liftId);
  const logsRead = useLastSessions(liftId);
  const amrapRead = useAmrapWarning(liftId);
  const { hide } = useHideLift();
  if (liftRead.hasFailed || logsRead.hasFailed || amrapRead.hasFailed) {
    const retry = () => {
      liftRead.retry();
      logsRead.retry();
      amrapRead.retry();
    };
    return <ReadFailure onRetry={retry} />;
  }
  const { lift, pickBar } = liftRead;
  const { logs, hasMore } = logsRead;
  if (!lift || !logs) return <SafeAreaView style={styles.screen} />;

  const { key } = lift;
  // Back to the list, which says "Strict Press hidden" with an Undo (section 7).
  const hideFromList = async () => {
    if (!(await hide(liftId))) return;
    navigation.dispatch(
      StackActions.popTo('Lifts', { hiddenLift: { id: liftId, key } }, { merge: true }),
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <LiftDetailView
        lift={lift}
        logs={logs}
        hasMoreLogs={hasMore}
        amrapWarning={amrapRead.warning}
        onBack={() => navigation.goBack()}
        onPickBar={pickBar}
        onSetOneRepMax={() => navigation.navigate('SetOneRepMax', { liftId, liftKey: key })}
        onLogSession={() => navigation.navigate('LogSession', { liftId })}
        onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
        onSeeAllLogs={() => navigation.navigate('History', { liftId })}
        onChangeFromAmrap={(warning) =>
          navigation.navigate('SetOneRepMax', { liftId, liftKey: key, amrap: warning.set })
        }
        onDismissAmrap={amrapRead.dismiss}
        onHide={hideFromList}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
