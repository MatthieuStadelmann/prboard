import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';

/**
 * Reads from the database each time the screen comes into view: the first time, and
 * again when the user comes back from a screen or sheet that may have changed it (a
 * new 1RM, a log, Edit lifts). A read that finishes after the screen lost focus is
 * dropped.
 *
 * @param read - Must keep its identity between renders (wrap it in `useCallback`),
 *   or it re-reads on every render. A read that throws sets `hasFailed`.
 * @returns `value`: `null` until the first read finishes. `setValue` for optimistic
 *   updates. `hasFailed` and `retry` for the "Couldn't read" screen.
 */
export const useReadOnFocus = <T>(read: (db: Database) => Promise<T>) => {
  const db = useDatabase();
  const [value, setValue] = useState<T | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(
    (isCurrent: () => boolean) =>
      read(db).then(
        (loaded) => {
          if (!isCurrent()) return;
          setValue(loaded);
          setHasFailed(false);
        },
        () => {
          if (isCurrent()) setHasFailed(true);
        },
      ),
    [db, read],
  );

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      load(() => isCurrent);
      return () => {
        isCurrent = false;
      };
    }, [load]),
  );

  return {
    value,
    setValue,
    hasFailed,
    retry: () => {
      setHasFailed(false);
      load(() => true);
    },
  };
};
