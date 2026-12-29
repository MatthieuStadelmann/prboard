/**
 * One step up or down, stopping at the bound when a full step would pass it: from a typed
 * 1 kg, − 1.25 gives 0.
 */
export const stepWithinBounds = (
  value: number,
  delta: number,
  { min, max }: { min: number; max: number },
): number => (delta < 0 ? Math.max(value + delta, min) : Math.min(value + delta, max));
