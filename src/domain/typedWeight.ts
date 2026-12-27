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

/** What a typed bodyweight turns into. */
export type TypedBodyweight =
  | { kind: 'empty' }
  | { kind: 'weight'; kg: number }
  | { kind: 'bodyweightOutOfRange' }
  | { kind: 'notANumber' };

/** Outside these it's a typo: 8 on the way to 80, 800 for 80. */
export const MIN_BODYWEIGHT_KG = 30;
export const MAX_BODYWEIGHT_KG = 250;

/** A comma counts as the decimal point (German keyboards). `null` = not a weight. */
const parseKg = (text: string): number | null => {
  const typed = Number(text.trim().replace(',', '.'));
  return Number.isFinite(typed) && typed >= 0 ? typed : null;
};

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
  if (text.trim() === '') return { kind: 'empty' };
  const typed = parseKg(text);
  if (typed === null) return { kind: 'notANumber' };

  const kg = roundToHalfKilo(typed);
  if (kg > MAX_LOAD_KG) return { kind: 'aboveMax' };
  if (equipment === 'barbell' && kg < LIGHTEST_BAR_KG) return { kind: 'belowLightestBar' };
  return { kind: 'weight', kg };
};

/**
 * Reads the lifter's own weight, typed on the number pad: rounded to 0.5, from
 * `MIN_BODYWEIGHT_KG` to `MAX_BODYWEIGHT_KG`.
 *
 * @example
 * readTypedBodyweight('80,3') // { kind: 'weight', kg: 80.5 }
 * readTypedBodyweight('8')    // { kind: 'bodyweightOutOfRange' }
 */
export const readTypedBodyweight = (text: string): TypedBodyweight => {
  if (text.trim() === '') return { kind: 'empty' };
  const typed = parseKg(text);
  if (typed === null) return { kind: 'notANumber' };

  const kg = roundToHalfKilo(typed);
  return kg < MIN_BODYWEIGHT_KG || kg > MAX_BODYWEIGHT_KG
    ? { kind: 'bodyweightOutOfRange' }
    : { kind: 'weight', kg };
};
