import { useEffect } from 'react';
import { playSuccessHaptic } from '@/utils/haptics';

/** The sheet opens with a success tap: a PR is the moment the app is for. */
export const useSuccessHapticOnOpen = () => {
  useEffect(() => {
    playSuccessHaptic();
  }, []);
};
