import { useState } from 'react';
import { type LiftKey, toggleVisibleLift } from '@/domain/lifts';
import { useDatabase } from '@/db/useDatabase';
import { updateVisibleLifts } from '@/services/liftService';
import { showWriteFailure } from '@/utils/showWriteFailure';

/**
 * The six ticks of Edit lifts, saved as they're tapped (like a Settings list, no Save):
 * unticked lifts are hidden, never deleted, and the last ticked one stays (section 7).
 * A failed save puts the tick back as it was.
 */
export const useVisibleLifts = (initialKeys: readonly LiftKey[]) => {
  const db = useDatabase();
  const [visibleKeys, setVisibleKeys] = useState<readonly LiftKey[]>(initialKeys);

  const toggle = async (key: LiftKey) => {
    const next = toggleVisibleLift(visibleKeys, key);
    if (!next) return;
    const previous = visibleKeys;
    setVisibleKeys(next);
    try {
      await updateVisibleLifts(db, next);
    } catch {
      setVisibleKeys(previous);
      showWriteFailure();
    }
  };

  return { visibleKeys, toggle };
};
