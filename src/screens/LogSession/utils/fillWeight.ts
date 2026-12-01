// Rules: docs/requirements.md, section 4 (a lift with no 1RM: the typed kg box).
import type { Equipment } from '@/domain/lifts';
import { readTypedWeight } from '@/domain/typedWeight';

/**
 * The weight to fill every set with while the kg box is being typed in, or `null` to
 * leave the sets alone: the text isn't a weight yet ("1" on the way to "140", "500"),
 * or it's the weight already there (focusing "100" and leaving it refills nothing).
 *
 * @example
 * readFillKgChange('132.7', 'barbell', 100)  // 132.5
 * readFillKgChange('100', 'barbell', 100)    // null
 * readFillKgChange('1', 'barbell', 100)      // null (below the bar)
 */
export const readFillKgChange = (
  text: string,
  equipment: Equipment,
  fillKg: number,
): number | null => {
  const typed = readTypedWeight(text, equipment);
  if (typed.kind !== 'weight' || typed.kg === fillKg) return null;
  return typed.kg;
};
