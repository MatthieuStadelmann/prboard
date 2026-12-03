// Rules: docs/requirements.md, section 2 ("Typing a weight").
import type { Equipment } from './lifts';
import { roundToHalfKilo } from './loads';
import { LIGHTEST_BAR_KG, MAX_LOAD_KG } from './plates';

/** What a weight typed on the number pad turns into when the field is left. */
export type TypedWeight =
  | { kind: 'empty' }
  | { kind: 'weight'; kg: number }
  | { kind: 'aboveMax' }
  | { kind: 'belowLightestBar' }
  | { kind: 'notANumber' };

/**
 * Reads a weight typed on the number pad: rounded to 0.5 like a load (132.7 → 132.5,
 * an exact half-step goes down), then checked against 400 kg and, on a barbell, the
 * 15 kg bar. A comma counts as the decimal point (German keyboards). Empty = no value.
 *
 * @example
 * readTypedWeight('132,7', 'barbell')  // { kind: 'weight', kg: 132.5 }
 * readTypedWeight('500', 'barbell')    // { kind: 'aboveMax' }
 * readTypedWeight('0', 'bodyweight')   // { kind: 'weight', kg: 0 }
 */
export const readTypedWeight = (text: string, equipment: Equipment): TypedWeight => {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return { kind: 'empty' };
  const typed = Number(trimmed);
  if (!Number.isFinite(typed) || typed < 0) return { kind: 'notANumber' };

  const kg = roundToHalfKilo(typed);
  if (kg > MAX_LOAD_KG) return { kind: 'aboveMax' };
  if (equipment === 'barbell' && kg < LIGHTEST_BAR_KG) return { kind: 'belowLightestBar' };
  return { kind: 'weight', kg };
};
