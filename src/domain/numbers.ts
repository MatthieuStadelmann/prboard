/**
 * Drops float noise by keeping 6 decimals: 121.50000000000003 → 121.5.
 * Noise sits around the 15th decimal and real weights have at most 2, so 6 is safe.
 *
 * @param value - A number that may carry float noise.
 * @returns The same number with the noise gone.
 */
export const removeFloatNoise = (value: number): number => Math.round(value * 1e6) / 1e6;
