import { useEffect, useRef } from 'react';
import { playSelectionHaptic } from '@/utils/haptics';
import { stepWithinBounds } from '../utils/stepWithinBounds';

const REPEAT_EVERY_MS = 70;

/**
 * Steps a number within `min`…`max`, with a selection tap each step. Holding keeps
 * stepping (75 → 100 % without 25 taps); it stops at a bound or on release.
 */
export const useHoldToStep = ({
  value,
  onChange,
  min,
  max,
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}) => {
  // Holding repeats from a timer, which would only see the value of the render it
  // started in: these refs always hold the latest.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopStepping = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopStepping, []);

  const stepBy = (delta: number) => {
    const next = stepWithinBounds(latest.current.value, delta, { min, max });
    if (next === latest.current.value) return stopStepping();
    latest.current.value = next;
    latest.current.onChange(next);
    playSelectionHaptic();
  };
  // A hold steps at once, then keeps stepping: a slow tap (released just after
  // `delayLongPress`) counts as a hold, and would otherwise add nothing.
  const startStepping = (delta: number) => {
    stopStepping();
    stepBy(delta);
    timer.current = setInterval(() => stepBy(delta), REPEAT_EVERY_MS);
  };

  return { stepBy, startStepping, stopStepping };
};
