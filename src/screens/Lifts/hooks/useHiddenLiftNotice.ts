import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useDatabase } from '@/db/useDatabase';
import { showLift } from '@/services/liftService';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';
import type { HiddenLiftNotice } from '../types';

/** "A few seconds" (section 7): long enough to read four words and reach Undo. */
const NOTICE_MS = 5000;

/**
 * The "Strict Press hidden · Undo" bar after a hide, kept in the Lifts route's params so
 * Lift detail can hand it back when it closes. Gone after a few seconds or on the next
 * tap (`dismiss`). VoiceOver hears it at once and keeps it until the next tap: a timer
 * would take Undo away before it's reached.
 *
 * @param onUndone - Re-reads the list once the lift is back.
 */
export const useHiddenLiftNotice = (notice: HiddenLiftNotice | undefined, onUndone: () => void) => {
  const db = useDatabase();
  const navigation = useNavigation();
  const dismiss = useCallback(() => navigation.setParams({ hiddenLift: undefined }), [navigation]);

  useEffect(() => {
    if (!notice) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isCurrent = true;
    AccessibilityInfo.announceForAccessibility(
      strings.lifts.list.hidden(strings.lifts.names[notice.key]),
    );
    AccessibilityInfo.isScreenReaderEnabled().then((isEnabled) => {
      if (isCurrent && !isEnabled) timer = setTimeout(dismiss, NOTICE_MS);
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [notice, dismiss]);

  const undo = async () => {
    if (!notice) return;
    dismiss();
    try {
      await showLift(db, notice.id);
      onUndone();
    } catch {
      showWriteFailure();
    }
  };

  return { dismiss, undo };
};
