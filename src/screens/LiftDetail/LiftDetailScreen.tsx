import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadFailure } from '@/components/ReadFailure';
import { colors } from '@/theme';
import { useHideFromList } from './hooks/useHideFromList';
import { useLiftDetailTab } from './hooks/useLiftDetailTab';
import { useLiftDetailReads } from './hooks/useLiftDetailReads';
import { LiftDetailView } from './LiftDetailView';

/** Lift detail: wires its reads and navigation to `LiftDetailView`. */
export const LiftDetailScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  /** Set by Log session after a save: Lift detail opens Sessions on that log. */
  savedLogId?: string;
}>) => {
  const { liftId, savedLogId } = route.params;
  const navigation = useNavigation();
  const { lift, pickBar, months, logCount, hasFailed, retry } = useLiftDetailReads(liftId);
  const { tab, pickTab, highlightedLogId } = useLiftDetailTab(savedLogId);
  const { hideFromList } = useHideFromList(liftId, lift?.key);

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
        highlightedLogId={highlightedLogId}
        onPickTab={pickTab}
        onBack={() => navigation.goBack()}
        onPickBar={pickBar}
        onSetOneRepMax={() => navigation.navigate('SetOneRepMax', { liftId, liftKey })}
        onLogSession={() => navigation.navigate('LogSession', { liftId })}
        onOpenLog={(logId) => navigation.navigate('LogSession', { liftId, logId })}
        onHide={hideFromList}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
