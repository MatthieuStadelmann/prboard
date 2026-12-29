import { useState } from 'react';
import { toCalendarDay } from '@/domain/dates';
import { LIFTS } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { useOnboardingStatus } from '@/onboardingStatus';
import { setUpLifts } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * "Get started": saves the lifts, without 1RMs, then the app switches to the Lifts
 * list for good (onboarding is shown once). 1RMs are set from Lift detail; hiding a
 * lift is the Lifts list's job: Hide from list (section 6).
 */
export const useFinishOnboarding = () => {
  const db = useDatabase();
  const { markOnboarded } = useOnboardingStatus();
  const [isSaving, setIsSaving] = useState(false);

  const finish = async () => {
    setIsSaving(true);
    try {
      await setUpLifts(db, {
        visibleKeys: LIFTS.filter((lift) => !lift.startsHidden).map((lift) => lift.key),
        oneRepMaxes: [],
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
