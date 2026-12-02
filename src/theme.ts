// Trial palette: Fontshare's yellow theme (brand.md still has v2 "Minimal").
export const colors = {
  ink: '#10100E',
  paper: '#FFFFE3',
  muted: '#606055',
  line: '#E8E8CF',
  inactive: '#C0C0AB',
  hairline: '#E8E8CF',
  surface: '#F8F8DD',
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
  bold: 'GeneralSans-Bold',
  mono: 'FragmentMono-Regular',
} as const;

/** The files behind `fonts`, loaded once in `App.tsx`. General Sans isn't in git: see the README. */
export const FONT_FILES = {
  [fonts.regular]: require('../assets/fonts/GeneralSans-Regular.otf'),
  [fonts.medium]: require('../assets/fonts/GeneralSans-Medium.otf'),
  [fonts.semibold]: require('../assets/fonts/GeneralSans-Semibold.otf'),
  [fonts.bold]: require('../assets/fonts/GeneralSans-Bold.otf'),
  [fonts.mono]: require('../assets/fonts/FragmentMono-Regular.ttf'),
};

/** The text styles of the minimal design (sizes from the canvas artboards). */
export const textStyles = {
  /** Screen titles: "Pick your lifts", "Back Squat". */
  title: {
    fontFamily: fonts.semibold,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: colors.ink,
  },
  /** Smaller titles in a header next to a back button. */
  headerTitle: { fontFamily: fonts.semibold, fontSize: 22, letterSpacing: -0.5, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.muted },
  /** Row names, chip labels, button labels. */
  strong: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  /** Small monospace labels: "1 of 2", "Set 1", dates, the % column. */
  label: { fontFamily: fonts.mono, fontSize: 12, color: colors.muted },
  /** Big numbers: the 1RM on the lift detail. */
  bigNumber: { fontFamily: fonts.semibold, fontSize: 44, letterSpacing: -1.5, color: colors.ink },
} as const;

/** Spacing used everywhere: 20 px screen sides, 44 px minimum tap targets. */
export const layout = {
  screenPadding: 20,
  tapTarget: 44,
} as const;
