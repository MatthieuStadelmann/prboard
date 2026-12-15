import type { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { colors } from '@/theme';
import { useLogSessionData } from './hooks/useLogSessionData';
import { LogSessionForm } from './LogSessionForm';

/**
 * Opened from Lift detail: "Log session" (new), or a Last sessions or History row
 * (`logId`, edit).
 * The form mounts once the lift is read, so its draft starts from the real 1RM.
 */
export const LogSessionScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  logId?: string;
  /** Set by the iOS calendar sheet when a day is picked (DayPicker). */
  pickedDay?: string;
}>) => {
  const { liftId, logId, pickedDay } = route.params;
  const { data, hasFailed, retry } = useLogSessionData(liftId, logId);
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!data) return <View style={styles.screen} />;
  return (
    <LogSessionForm
      lift={data.lift}
      log={data.log}
      startsWithAmrap={data.startsWithAmrap}
      pickedDay={pickedDay}
    />
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
});
