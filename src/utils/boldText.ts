/** General Sans weights, lightest to heaviest, as `theme.ts` loads them. */
export type GeneralSansWeight = 'regular' | 'medium' | 'semibold' | 'bold';

const NEXT_HEAVIER: Record<GeneralSansWeight, GeneralSansWeight> = {
  regular: 'medium',
  medium: 'semibold',
  semibold: 'bold',
  bold: 'bold',
};

/**
 * The weight to load for a General Sans family: one step heavier when iOS Bold Text
 * is on (HIG: custom fonts should honour it the way the system font does).
 */
export const resolveBoldTextWeight = (
  weight: GeneralSansWeight,
  isBoldTextEnabled: boolean,
): GeneralSansWeight => (isBoldTextEnabled ? NEXT_HEAVIER[weight] : weight);
