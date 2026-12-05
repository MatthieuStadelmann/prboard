// Rules: docs/requirements.md, section 6 ("Onboarding is shown once").
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useDatabase } from '@/db/useDatabase';
import { hasSetUpLifts } from '@/services/liftService';

type OnboardingStatus = {
  isOnboarded: boolean;
  /** Called after "Start using PR Board" saved the lifts: the app switches to the Lifts list. */
  markOnboarded: () => void;
  /** Local dev only: after the data was erased, the app switches back to onboarding. */
  restartOnboarding: () => void;
};

const OnboardingStatusContext = createContext<OnboardingStatus | null>(null);

/**
 * Reads once, at start-up, whether onboarding already ran, and renders nothing until
 * it knows (a few milliseconds), so the first screen is never the wrong one.
 */
export const OnboardingStatusProvider = ({ children }: { children: ReactNode }) => {
  const db = useDatabase();
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);

  useEffect(() => {
    hasSetUpLifts(db).then(setIsOnboarded, setLoadError);
  }, [db]);

  const status = useMemo(
    () => ({
      isOnboarded: isOnboarded === true,
      markOnboarded: () => setIsOnboarded(true),
      restartOnboarding: () => setIsOnboarded(false),
    }),
    [isOnboarded],
  );

  if (loadError) throw loadError;
  if (isOnboarded === null) return null;
  return (
    <OnboardingStatusContext.Provider value={status}>{children}</OnboardingStatusContext.Provider>
  );
};

export const useOnboardingStatus = (): OnboardingStatus => {
  const status = useContext(OnboardingStatusContext);
  if (!status) throw new Error('useOnboardingStatus needs an OnboardingStatusProvider above it');
  return status;
};

// The navigator's `if:` takes a hook returning a boolean, so these two pick one field.
export const useIsOnboarded = () => useOnboardingStatus().isOnboarded;
export const useIsNotOnboarded = () => !useOnboardingStatus().isOnboarded;
