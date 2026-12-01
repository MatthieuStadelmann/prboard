import { useState } from 'react';
import { sortInLiftOrder, LiftKey } from '@/domain/lifts';

/**
 * The six-tick list of Pick lifts (onboarding) and Edit lifts. `pickedKeys` stays in
 * the fixed `LIFTS` order whatever order the lifts were ticked in.
 */
export const usePickedLifts = (initialKeys: readonly LiftKey[]) => {
  const [picked, setPicked] = useState<readonly LiftKey[]>(initialKeys);
  const toggle = (key: LiftKey) =>
    setPicked((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));
  return { pickedKeys: sortInLiftOrder(picked), toggle };
};
