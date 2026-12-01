// Brand tokens from brand.md (palette v2 "Minimal", warm).
export const colors = {
  ink: '#1A1915',
  paper: '#F2F2ED',
  muted: '#6B6A64',
  line: '#D2D1CA',
  hairline: '#DEDDD6',
  surface: '#E5E4DE',
} as const;

/**
 * Font families. In React Native each weight of a custom font is its own family, so
 * pick one of these instead of setting `fontWeight` (which would fall back to a
 * synthetic bold). General Sans for the UI, Fragment Mono for numbers and labels.
 */
export const fonts = {
  regular: 'GeneralSans-Regular',
  medium: 'GeneralSans-Medium',
  semibold: 'GeneralSans-Semibold',
  mono: 'FragmentMono-Regular',
} as const;

/** The files behind `fonts`, loaded once in `App.tsx`. General Sans isn't in git: see the README. */
export const FONT_FILES = {
  [fonts.regular]: require('../assets/fonts/GeneralSans-Regular.otf'),
  [fonts.medium]: require('../assets/fonts/GeneralSans-Medium.otf'),
  [fonts.semibold]: require('../assets/fonts/GeneralSans-Semibold.otf'),
  [fonts.mono]: require('../assets/fonts/FragmentMono-Regular.ttf'),
};
