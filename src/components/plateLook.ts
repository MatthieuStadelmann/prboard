import type { ViewStyle } from 'react-native';
import { borderWidths, colors } from '@/theme';

// Bumper colours as on the box floor (IWF), bright like new bumpers: you read "blue,
// green" and know what to load. They're data, not brand colours.
const BUMPER_COLORS: Record<number, string> = {
  20: '#0052FF',
  15: '#FFE500',
  10: '#00B140',
  5: colors.paper,
};

// Change plates (2.5 and under) are metal: black iron, except the 1.25, which is bright
// steel so it reads apart from the 2.5 beside it. Not red, as change plates often are:
// red is the PR. Cool and darker than the warm `inactive` grey, so it doesn't look off.
const CHANGE_PLATE_COLORS: Record<number, string> = {
  1.25: '#9A9DA3',
};

// The light ones get an ink edge to show on the grey card and the white screen.
const LIGHT_PLATES = new Set([15, 5, 1.25]);

/** True for the bumpers (5 kg and up), false for the metal change plates. */
export const isBumper = (plate: number) => plate in BUMPER_COLORS;

/** A plate's fill, and its edge when it's a light one. */
export const buildPlateStyle = (plate: number): ViewStyle => ({
  backgroundColor: BUMPER_COLORS[plate] ?? CHANGE_PLATE_COLORS[plate] ?? colors.ink,
  ...(LIGHT_PLATES.has(plate) && { borderWidth: borderWidths.hairline, borderColor: colors.ink }),
});

/** The number on a plate chip: white on blue and on black iron, ink on the light ones. */
export const plateTextColor = (plate: number) =>
  plate === 20 || buildPlateStyle(plate).backgroundColor === colors.ink ? colors.paper : colors.ink;
