import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import type { LiftDetailTab } from '../types';

/**
 * Which tab Lift detail shows (section 7): Weights when it opens; Sessions when a log
 * was just saved, with that log's row highlighted. The saved log comes as the
 * `savedLogId` param, read once when Lift detail is back in view (after the PR sheet,
 * if one showed) and then cleared.
 */
export const useLiftDetailTab = (savedLogId: string | undefined) => {
  const navigation = useNavigation();
  const [tab, setTab] = useState<LiftDetailTab>('weights');
  const [highlightedLogId, setHighlightedLogId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!savedLogId) return;
      setTab('sessions');
      setHighlightedLogId(savedLogId);
      navigation.setParams({ savedLogId: undefined });
    }, [savedLogId, navigation]),
  );

  // A row is highlighted once: coming back to Sessions doesn't light it again.
  const pickTab = (picked: LiftDetailTab) => {
    setTab(picked);
    setHighlightedLogId(null);
  };

  return { tab, pickTab, highlightedLogId };
};
