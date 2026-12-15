import { STACKED_LAYOUT_FONT_SCALE } from '@/theme';

/**
 * Whether the PR sheet has room for its two drawings, the red band and the loaded bar.
 * From the stacked-layout text size up they're left out: the sheet can't scroll
 * (`fitToContents`), and with the 88 pt number and a wrapped body they'd push the accept
 * button off a small phone (iPhone SE at accessibility sizes).
 */
export const hasRoomForPrDrawings = (fontScale: number): boolean =>
  fontScale <= STACKED_LAYOUT_FONT_SCALE;
