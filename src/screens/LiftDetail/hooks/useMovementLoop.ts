import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import type { Movement } from '@/domain/movements';

/**
 * Runs a lift on a loop, from its start (section 7). With Reduce Motion on it waits on the
 * still until the user plays it. It stops under another screen.
 */
export const useMovementLoop = ({ keyPositions, stillAtSeconds }: Movement) => {
  const isOnScreen = useIsFocused();
  const isReduceMotionOn = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(!isReduceMotionOn);
  const seconds = useSharedValue(isReduceMotionOn ? stillAtSeconds : 0);
  const durationSeconds = keyPositions[keyPositions.length - 1].seconds;

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    const elapsed = (timeSincePreviousFrame ?? 0) / 1000;
    seconds.set((seconds.get() + elapsed) % durationSeconds);
  }, false);

  const isRunning = isPlaying && isOnScreen;
  useEffect(() => {
    frames.setActive(isRunning);
  }, [frames, isRunning]);

  return { seconds, isPlaying, isRunning, togglePlaying: () => setIsPlaying((was) => !was) };
};
