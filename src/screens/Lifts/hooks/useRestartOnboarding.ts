import { Alert } from 'react-native';
import { eraseAllData } from '@/services/appDataService';
import { useDatabase } from '@/db/useDatabase';
import { useOnboardingStatus } from '@/onboardingStatus';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

const copy = strings.lifts.list.devRestartOnboarding;

/**
 * Local dev only: asks first, erases every row, then the app switches to onboarding
 * (the navigator drops the app screens, as when onboarding finishes).
 */
export const useRestartOnboarding = () => {
  const db = useDatabase();
  const { restartOnboarding } = useOnboardingStatus();

  const confirmRestart = () =>
    Alert.alert(copy.title, copy.body, [
      { text: copy.cancel, style: 'cancel' },
      {
        text: copy.erase,
        style: 'destructive',
        onPress: async () => {
          try {
            await eraseAllData(db);
            restartOnboarding();
          } catch {
            showWriteFailure();
          }
        },
      },
    ]);

  return { confirmRestart };
};
