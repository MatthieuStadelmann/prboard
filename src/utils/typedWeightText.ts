// Rules: docs/requirements.md, section 2 ("Typing a weight").
import type { Equipment } from '@/domain/lifts';
import { readTypedWeight, TypedWeight } from '@/domain/typedWeight';
import { formatKg } from '@/format';

/** Why a typed weight was refused: one of `strings.typedWeight`. */
export type TypedWeightError = Exclude<TypedWeight['kind'], 'empty' | 'weight'>;

/**
 * What a number-pad field shows once the user leaves it: the weight rounded to 0.5
 * (132.7 → "132.5"), or emptied with the reason when it's refused ("the value isn't
 * kept").
 */
export const settleTypedText = (
  text: string,
  equipment: Equipment,
): { text: string; error: TypedWeightError | null } => {
  const typed = readTypedWeight(text, equipment);
  if (typed.kind === 'empty') return { text: '', error: null };
  if (typed.kind === 'weight') return { text: formatKg(typed.kg), error: null };
  return { text: '', error: typed.kind };
};
