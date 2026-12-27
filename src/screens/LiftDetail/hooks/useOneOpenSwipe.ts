import { useRef } from 'react';

/** Keeps one swiped row open at a time, as in iOS lists: opening one closes the last. */
export const useOneOpenSwipe = () => {
  const closeOpenRow = useRef<(() => void) | null>(null);
  return {
    trackOpenRow: (close: () => void) => {
      closeOpenRow.current?.();
      closeOpenRow.current = close;
    },
  };
};
