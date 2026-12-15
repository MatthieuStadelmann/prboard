/** Areal weights, lightest to heaviest, as `theme.ts` loads them. */
export type ArealWeight = 'regular' | 'medium' | 'bold';

const NEXT_HEAVIER: Record<ArealWeight, ArealWeight> = {
  regular: 'medium',
  medium: 'bold',
  bold: 'bold',
};

/**
 * The weight to load for an Areal family: one step heavier when iOS Bold Text is on
 * (HIG: custom fonts should honour it the way the system font does).
 */
export const resolveBoldTextWeight = (
  weight: ArealWeight,
  isBoldTextEnabled: boolean,
): ArealWeight => (isBoldTextEnabled ? NEXT_HEAVIER[weight] : weight);
