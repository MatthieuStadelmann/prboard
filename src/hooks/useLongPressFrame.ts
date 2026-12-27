import { useRef } from 'react';
import type { PressableInstance } from 'react-native';
import { playLongPressHaptic } from '@/utils/haptics';

/** Where a long-pressed row sits in the window, for its menu to open next to it. */
export type RowFrame = { x: number; y: number; width: number; height: number };

/**
 * A row's long-press: the haptic, then where the row sits, for `LongPressMenu`.
 *
 * @returns `rowRef` goes on the row's Pressable. Without a handler, no `openMenu`.
 */
export const useLongPressFrame = (onLongPress: ((frame: RowFrame) => void) | undefined) => {
  const rowRef = useRef<PressableInstance>(null);
  const openMenu =
    onLongPress &&
    (() =>
      rowRef.current?.measureInWindow((x, y, width, height) => {
        playLongPressHaptic();
        onLongPress({ x, y, width, height });
      }));
  return { rowRef, openMenu };
};
