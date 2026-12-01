/**
 * Drops float noise by keeping 6 decimals: 121.50000000000003 → 121.5.
 * Noise sits around the 15th decimal and real weights have at most 2, so 6 is safe.
 *
 * @param value - A number that may carry float noise.
 * @returns The same number with the noise gone.
 */
export const removeFloatNoise = (value: number): number => Math.round(value * 1e6) / 1e6;

/**
 * Rounds a weight **down** to the 0.5 kg below it: 117.83 → 117.5.
 *
 * `Math.floor` only rounds to whole numbers, so it counts in half-kilos: × 2, floor,
 * ÷ 2 (117.83 kg → 235.67 half-kilos → 235 → 117.5 kg). Float noise is removed first,
 * so a weight that is exactly on a half-kilo stays there (99 stored as 98.99999999
 * gives 99, not 98.5).
 *
 * @param kg - Any weight, 0 or more.
 * @returns The weight rounded down to 0.5 kg.
 * @example
 * roundDownToHalfKilo(117.83) // 117.5
 * roundDownToHalfKilo(116.67) // 116.5
 * roundDownToHalfKilo(99)     // 99
 */
export const roundDownToHalfKilo = (kg: number): number => Math.floor(removeFloatNoise(kg * 2)) / 2;
