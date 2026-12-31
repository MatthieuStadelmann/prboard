import { layout } from '@/theme';

const TRACKING = -0.05;
const LINE_HEIGHT = 0.86;
/** "Board" in Areal Medium at that tracking, from the B's stem to the d's, in ems. */
const BOARD_WIDTH = 2.443;
const SPACE_BEFORE_B = 0.083;
/** React Native 0.88 on iOS cuts off letters taller than their line at the text's top edge. */
const ROOM_ABOVE_CAPITALS = 0.1;

/** The size at which "Board" runs from one screen margin to the other. */
export const fitBrandName = (screenWidth: number) => {
  const fontSize = (screenWidth - 2 * layout.screenPadding) / BOARD_WIDTH;
  return {
    fontSize,
    lineHeight: fontSize * LINE_HEIGHT,
    letterSpacing: fontSize * TRACKING,
    marginHorizontal: -fontSize * SPACE_BEFORE_B,
    paddingTop: fontSize * ROOM_ABOVE_CAPITALS,
  };
};
