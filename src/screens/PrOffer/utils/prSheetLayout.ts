import { STACKED_LAYOUT_FONT_SCALE } from '@/theme';

/**
 * Whether the PR sheet has room for the loaded bar. From the stacked-layout text size up
 * it's left out: the sheet can't scroll (`fitToContents`), and with the 88 pt number and a
 * wrapped body it would push the accept button off a small phone (iPhone SE at
 * accessibility sizes).
 */
export const hasRoomForLoadedBar = (fontScale: number): boolean =>
  fontScale <= STACKED_LAYOUT_FONT_SCALE;
