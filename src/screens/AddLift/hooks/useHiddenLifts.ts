import { useCallback } from 'react';
import type { Database } from '@/db/database';
import { useDatabase } from '@/db/useDatabase';
import { sortByName } from '@/domain/lifts';
import { useReadOnFocus } from '@/hooks/useReadOnFocus';
import { listHiddenLifts, showLift } from '@/services/liftService';
import { strings } from '@/strings';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The Add lift sheet's lifts, A to Z by the names shown. `add` puts one back on the list
 * and takes it out of the sheet once saved.
 *
 * @returns `add` resolves to the lifts still hidden, or `null` when the save failed (the
 *   user was told).
 */
export const useHiddenLifts = () => {
  const db = useDatabase();
  const { value, setValue, hasFailed, retry } = useReadOnFocus(
    useCallback(
      async (database: Database) =>
        sortByName(await listHiddenLifts(database), (key) => strings.lifts.names[key]),
      [],
    ),
  );

  const add = async (liftId: string) => {
    try {
      await showLift(db, liftId);
    } catch {
      showWriteFailure();
      return null;
    }
    const left = (value ?? []).filter((lift) => lift.id !== liftId);
    setValue(left);
    return left;
  };

  return { hiddenLifts: value, add, hasFailed, retry };
};
