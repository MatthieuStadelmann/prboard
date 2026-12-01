import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { strings } from '@/strings';

const copy = strings.logSession.discard;

/**
 * Leaving with unsaved changes (back button or back gesture) asks "Discard this log?"
 * first; nothing changed, no question (section 4).
 *
 * @returns `leave`: goes somewhere without asking, after a save or a delete. It waits
 *   one render, so the guard is off before the screen goes.
 */
export const useDiscardGuard = (isChanged: boolean) => {
  const navigation = useNavigation();
  const [pendingExit, setPendingExit] = useState<(() => void) | null>(null);

  usePreventRemove(isChanged && !pendingExit, ({ data }) => {
    Alert.alert(copy.title, undefined, [
      { text: copy.keepEditing, style: 'cancel' },
      {
        text: copy.discard,
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  useEffect(() => {
    pendingExit?.();
  }, [pendingExit]);

  const leave = (exit: () => void) => setPendingExit(() => exit);
  return { leave };
};
