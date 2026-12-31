import type { ColorValue, ViewStyle } from 'react-native';
import { lightDarkColor } from '@/lightDarkColor';
import { borderWidths } from '@/theme';

type PlateLook = { fill: ColorValue; number: string; edge?: ColorValue };

const BLACK = '#1A1915';
const WHITE = '#FFFFFF';
const YELLOW = '#FFE500';

// Bumper colours as on the box floor (IWF), bright like new bumpers: you read "blue,
// green" and know what to load. They're data, not brand colours, and the same in both
// themes. The light ones have a black edge on the light theme's grey card and white
// screen; in the dark they stand out by themselves.
const BUMPER_LOOKS: Record<number, PlateLook> = {
  20: { fill: '#0052FF', number: WHITE },
  15: { fill: YELLOW, number: BLACK, edge: lightDarkColor(BLACK, YELLOW) },
  10: { fill: '#00B140', number: BLACK },
  5: { fill: WHITE, number: BLACK, edge: lightDarkColor(BLACK, WHITE) },
};

// Change plates (2.5 and under) are black iron, grey in the dark (canvas "PR Board — Dark
// theme", L2), except the 1.25: lilac, from Dinamo's own palette (as is the 20's blue), so
// it reads apart from the 2.5 beside it and from the white 5. Not red, as change plates
// often are: red is the PR.
const IRON_LOOK: PlateLook = { fill: lightDarkColor(BLACK, '#5A5F62'), number: WHITE };
const LILAC_LOOK: PlateLook = { fill: '#D497FE', number: BLACK };

const findPlateLook = (plate: number): PlateLook =>
  BUMPER_LOOKS[plate] ?? (plate === 1.25 ? LILAC_LOOK : IRON_LOOK);

/** A plate's own colour, for a plate drawn from the side. */
export const plateFill = (plate: number) => findPlateLook(plate).fill;

/** True for the bumpers (5 kg and up), false for the metal change plates. */
export const isBumper = (plate: number) => plate in BUMPER_LOOKS;

/** A plate's fill, and its edge when it's a light one. */
export const buildPlateStyle = (
  plate: number,
  toBorderColor: (color: ColorValue) => ColorValue,
): ViewStyle => {
  const { fill, edge } = findPlateLook(plate);
  return {
    backgroundColor: fill,
    ...(edge && { borderWidth: borderWidths.hairline, borderColor: toBorderColor(edge) }),
  };
};

/** The number on a plate chip: white on blue and on iron, black on the light ones. */
export const plateTextColor = (plate: number) => findPlateLook(plate).number;
