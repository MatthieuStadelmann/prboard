import { useState } from 'react';
import { toCalendarDay } from '@/domain/dates';
import { LIFTS, LiftKey } from '@/domain/lifts';
import { OneRepMax } from '@/domain/oneRepMax';
import { useDatabase } from '@/db/useDatabase';
import { useOnboardingStatus } from '@/onboardingStatus';
import { setUpLifts } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Start using PR Board": saves all six lifts and the filled 1RMs in one go, then the app
 * switches to the Lifts list for good (onboarding is shown once). Hiding a lift is Edit
 * lifts' job, never onboarding's (section 6).
 */
export const useFinishOnboarding = () => {
  const db = useDatabase();
  const { markOnboarded } = useOnboardingStatus();
  const [isSaving, setIsSaving] = useState(false);

  const finish = async (oneRepMaxes: { key: LiftKey; oneRepMax: OneRepMax }[]) => {
    setIsSaving(true);
    try {
      await setUpLifts(db, {
        visibleKeys: LIFTS.map((lift) => lift.key),
        oneRepMaxes,
        today: toCalendarDay(new Date()),
      });
      markOnboarded();
    } catch {
      showWriteFailure();
    } finally {
      setIsSaving(false);
    }
  };

  return { finish, isSaving };
};
