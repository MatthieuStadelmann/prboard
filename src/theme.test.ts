import type { ColorValue } from 'react-native';
import type { LightDarkPair } from './lightDarkColor';
import { colors } from './theme';

const hexIn = (color: ColorValue, theme: 'light' | 'dark') =>
  typeof color === 'string' ? color : (color as unknown as LightDarkPair).dynamic[theme];

const luminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (a: string, b: string) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

const TEXT_ON: [string, ColorValue, ColorValue][] = [
  ['ink on a screen', colors.ink, colors.paper],
  ['ink on a field', colors.ink, colors.control],
  ['a button label', colors.paper, colors.ink],
  ['muted on a screen', colors.muted, colors.paper],
  ['muted on a sheet', colors.muted, colors.sheet],
  ['muted on a card', colors.muted, colors.card],
  ["muted on a sheet's card", colors.muted, colors.control],
  ['"New PR" on its sheet', colors.pr, colors.sheet],
  ['the PR badge', colors.onPrBadge, colors.prBadge],
  ['an error on a screen', colors.error, colors.paper],
  ['an error on a card', colors.error, colors.card],
  ['"Delete" behind a session', colors.paper, colors.error],
];

describe.each(['light', 'dark'] as const)('text in the %s theme', (theme) => {
  it.each(TEXT_ON)('%s has 4.5:1 contrast', (_name, text, background) => {
    expect(contrast(hexIn(text, theme), hexIn(background, theme))).toBeGreaterThanOrEqual(4.5);
  });
});
