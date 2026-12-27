import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { Log } from '@/domain/logs';
import type { LiftDetails } from '@/services/liftService';
import { strings } from '@/strings';
import { colors } from '@/theme';
import { useLogSession } from './hooks/useLogSession';
import { useOpenDayPicker } from './hooks/useOpenDayPicker';
import { LogSessionView } from './LogSessionView';

/**
 * Log session's form, mounted once the lift is read: wires `useLogSession` to
 * `LogSessionView`.
 */
export const LogSessionForm = ({
  lift,
  log,
  startsWithAmrap,
  pickedDay,
}: {
  lift: LiftDetails;
  log: Log | null;
  startsWithAmrap: boolean;
  pickedDay: string | undefined;
}) => {
  const navigation = useNavigation();
  const session = useLogSession(lift, log, startsWithAmrap, pickedDay);
  const { editor, today } = session;
  const { openDayPicker } = useOpenDayPicker({
    day: editor.draft.date,
    today,
    onChange: editor.changeDate,
  });

  return (
    <SafeAreaView style={styles.screen}>
      <LogSessionView
        liftName={strings.lifts.names[lift.key]}
        equipment={lift.equipment}
        isEditing={log !== null}
        draft={editor.draft}
        today={today}
        currentOneRepMax={session.currentOneRepMax}
        showsPercent={session.showsPercent}
        fillWeight={session.fillWeight}
        setWeights={session.setWeights}
        typedCounts={session.typedCounts}
        bodyweight={session.bodyweight}
        canSave={session.canSave}
        onBack={() => navigation.goBack()}
        onPickDay={openDayPicker}
        onSwitchMode={session.switchMode}
        onChangeSetCount={session.changeSetCount}
        onChangeSchemeReps={session.changeSchemeReps}
        onChangePercent={session.changePercent}
        onChangeSet={session.changeSet}
        onMarkLastSetAmrap={session.markLastSetAmrap}
        onChangeNote={editor.changeNote}
        onSave={session.save}
        onDelete={session.confirmDelete}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
