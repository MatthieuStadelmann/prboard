import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import { colors } from '@/theme';
import { useHideFromList } from './hooks/useHideFromList';
import { useLiftDetailData } from './hooks/useLiftDetailData';
import { LiftDetailView } from './LiftDetailView';

/** Lift detail: wires its reads and navigation to `LiftDetailView`. */
export const LiftDetailScreen = ({ route }: StaticScreenProps<{ liftId: string }>) => {
  const { liftId } = route.params;
  const navigation = useNavigation();
  const { lift, pickBar, logs, hasMoreLogs, amrapWarning, dismissAmrap, hasFailed, retry } =
    useLiftDetailData(liftId);
  const { hideFromList } = useHideFromList(liftId, lift?.key);

  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift || !logs) return <SafeAreaView style={styles.screen} />;
  const liftKey = lift.key;

  return (
    <SafeAreaView style={styles.screen}>
      <LiftDetailView
        lift={lift}
        logs={logs}
        hasMoreLogs={hasMoreLogs}
        amrapWarning={amrapWarning}
        onBack={() => navigation.goBack()}
        onPickBar={pickBar}
        onSetOneRepMax={() => navigation.navigate('SetOneRepMax', { liftId, liftKey })}
        onLogSession={() => navigation.navigate('LogSession', { liftId })}
        onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
        onSeeAllLogs={() => navigation.navigate('History', { liftId })}
        onChangeFromAmrap={(warning) =>
          navigation.navigate('SetOneRepMax', { liftId, liftKey, amrap: warning.set })
        }
        onDismissAmrap={dismissAmrap}
        onHide={hideFromList}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
