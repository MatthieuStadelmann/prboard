import type { ViewStyle } from 'react-native';
import { borderWidths, colors } from '@/theme';

// Bumper colours as on the box floor (IWF), bright like new bumpers: you read "blue,
// green" and know what to load. Change plates (2.5 and under) are metal, so they stay
// ink: a red 2.5 would also clash with the PR red. They're data, not brand colours.
const BUMPER_COLORS: Record<number, string> = {
  20: '#0052FF',
  15: '#FFE500',
  10: '#00B140',
  5: colors.paper,
};

// The light ones get an ink edge to show on the grey card and the white screen.
const LIGHT_PLATES = new Set([15, 5]);

/** True for the bumpers (5 kg and up), false for the metal change plates. */
export const isBumper = (plate: number) => plate in BUMPER_COLORS;

/** A plate's fill, and its edge when it's a light one. */
export const buildPlateStyle = (plate: number): ViewStyle => ({
  backgroundColor: BUMPER_COLORS[plate] ?? colors.ink,
  ...(LIGHT_PLATES.has(plate) && { borderWidth: borderWidths.hairline, borderColor: colors.ink }),
});

/** The number on a plate chip: white on blue and on the metal plates, ink on the rest. */
export const plateTextColor = (plate: number) =>
  plate === 20 || !isBumper(plate) ? colors.paper : colors.ink;
