import { type GeneralSansWeight, resolveBoldTextWeight } from '@/utils/boldText';

/** "Board on concrete" (brand.md): whiteboard cards on a concrete wall, one red for PRs. */
export const colors = {
  ink: '#1A1915',
  /** Screen background: the box's concrete wall. */
  wall: '#E6E6E1',
  /** Cards, sheets, controls, and text on ink: the whiteboard. */
  board: '#FBFBF8',
  /** Darker than v2 so small labels pass 4.5:1 on the wall too. */
  muted: '#5E5D57',
  line: '#D2D1CA',
  inactive: '#B5B4AD',
  hairline: '#E6E6E0',
  surface: '#DEDDD7',
  /** Marker red. One job: marking PRs. Never on buttons; errors have their own red. */
  pr: '#C8261B',
  /**
   * The rep-record badges, one marker per rep count, warmer the closer to the red PR:
   * magenta, violet, teal. One job each. Board text on them: 6.1:1 or more.
   */
  repRecord: { 2: '#A8326E', 3: '#5B3E9E', 5: '#0B5F6B' },
  /**
   * Error red: error text, the edge of a refused field, and destructive actions ("Delete
   * log"). Never grey or ink (an error isn't secondary, nor ordinary text). Darker than
   * the PR red, and keeps its own shape (text with an icon, never a filled badge). 5.3:1
   * on the wall.
   */
  error: '#B42318',
} as const;

/**
 * Font families. In React Native each weight of a custom font is its own family, so
 * pick one of these instead of setting `fontWeight` (which would fall back to a
 * synthetic bold). General Sans for the UI and the numbers that matter; Fragment Mono
 * for labels, %, dates and units (brand.md).
 */
export const fonts = {
  regular: 'GeneralSans-Regular',
  medium: 'GeneralSans-Medium',
  semibold: 'GeneralSans-Semibold',
  bold: 'GeneralSans-Bold',
  /** Labels, %, dates, units. One weight only. */
  mono: 'FragmentMono-Regular',
} as const;

const GENERAL_SANS_FILES = {
  regular: require('../assets/fonts/GeneralSans-Regular.otf'),
  medium: require('../assets/fonts/GeneralSans-Medium.otf'),
  semibold: require('../assets/fonts/GeneralSans-Semibold.otf'),
  bold: require('../assets/fonts/GeneralSans-Bold.otf'),
};

/**
 * The files behind `fonts`, loaded once in `App.tsx`. General Sans isn't in git: see
 * the README. With iOS Bold Text on, each family loads the next heavier file, so every
 * style gets bolder without changing (HIG: custom fonts must honour Bold Text). Fragment
 * Mono has one weight, so it stays. Read at launch: a change applies on the next one.
 */
export const buildFontFiles = (isBoldTextEnabled: boolean) => {
  const file = (weight: GeneralSansWeight) =>
    GENERAL_SANS_FILES[resolveBoldTextWeight(weight, isBoldTextEnabled)];
  return {
    [fonts.regular]: file('regular'),
    [fonts.medium]: file('medium'),
    [fonts.semibold]: file('semibold'),
    [fonts.bold]: file('bold'),
    [fonts.mono]: require('../assets/fonts/FragmentMono-Regular.ttf'),
  };
};

/**
 * How far display numbers (44 px and up) may grow with the text size. They're already
 * large; Apple's own Large Title grows about 1.8× at the largest size, React Native
 * text about 3.5×, which would push "142.5 kg" off the screen.
 */
export const MAX_DISPLAY_FONT_SCALE = 1.3;

/**
 * From the largest standard text size (xxxLarge, about 1.35×) up, rows that put several
 * things on one line stack them instead (HIG: "consider using a stacked layout").
 */
export const STACKED_LAYOUT_FONT_SCALE = 1.3;

/**
 * Spacing: a strict 4-px grid (decided 2026-12-14). Every padding, margin and gap uses
 * one of these; a value between two steps takes the closer look, never a new number.
 */
export const space = {
  xxs: 2,
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 48,
} as const;

/** Corner radii. A pill is round whatever its height (React Native clamps the radius). */
export const radius = {
  /** The bars of the plate drawing in the % table. */
  plate: 2,
  /** Boxes in a form: the scheme's kg, sets and reps. */
  field: 20,
  /** Cards, sheets and the note field. */
  card: 24,
  /** Buttons, chips, badges, toggles. */
  pill: 999,
} as const;

export const borderWidths = {
  /** Dividers between rows, the white plate's edge. */
  hairline: 1,
  /** Cards, outlined buttons, fields. */
  outline: 1.5,
  /** A refused field's edge. */
  invalid: 2,
} as const;

/** The line between two rows of a card. */
export const divider = {
  borderBottomWidth: borderWidths.hairline,
  borderBottomColor: colors.hairline,
} as const;

/**
 * The text styles of the minimal design (sizes from the canvas artboards). Components
 * use these, never their own `fontSize`; a new size means a new role here.
 */
export const textStyles = {
  /** Screen titles: "Pick your lifts", "Back Squat". */
  title: {
    fontFamily: fonts.semibold,
    fontSize: 34,
    // iOS Large Title is 34/41: two-line titles need the room.
    lineHeight: 41,
    letterSpacing: -1,
    color: colors.ink,
  },
  /** Smaller titles in a header next to a back button. */
  headerTitle: { fontFamily: fonts.semibold, fontSize: 22, letterSpacing: -0.5, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.muted },
  /** Small sentences: the welcome footnote, the log summary (iOS Footnote 13/18). */
  footnote: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  /** The Welcome screen's next steps: body, one size up. */
  bodyLarge: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: colors.muted },
  /** Secondary sentences and the plates line: "No sessions yet", a log's note. */
  bodySmall: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20, color: colors.muted },
  /** What the user types in a one-line field: the note. No line height, so it centres. */
  input: { fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
  /** Row names, chip labels, button labels (iOS Headline: 17). */
  strong: { fontFamily: fonts.semibold, fontSize: 17, color: colors.ink },
  /** Small buttons and chips, a log's set: "Today", "Back Squat", "95 × 9". */
  strongSmall: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  /** A number in a row or a field: the % table's kg, steppers, the scheme's boxes. */
  value: { fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.3, color: colors.ink },
  /**
   * Small monospace labels: "1 of 2", "Set 1", dates, the % column. 13, not 12: mono
   * reads smaller than its size, and 12 sits at the floor. Never for sentences.
   */
  label: { fontFamily: fonts.mono, fontSize: 13, color: colors.muted },
  /** Mono one size up: dates on log rows, the % column, the unit on a Lifts row. */
  labelLarge: { fontFamily: fonts.mono, fontSize: 14, color: colors.muted },
  /** The smallest mono, at the floor: column headers, badges, "AMRAP" after a set. */
  labelSmall: { fontFamily: fonts.mono, fontSize: 12, color: colors.muted },
  /** An underlined mono link in ink: "Change" next to the 1RM, "See all". */
  link: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  /** A link that does something in a form, in a sentence's font: "Use bodyweight". */
  actionLink: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 24,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  /** Why a value was refused: "Max 400 kg". General Sans, in error red. */
  error: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.error },
  /** Big numbers: the 1RM on the lift detail. */
  bigNumber: { fontFamily: fonts.semibold, fontSize: 44, letterSpacing: -1.5, color: colors.ink },
  /** The unit after a big number, in ink so "155 kg" reads as one value. */
  bigNumberUnit: { fontFamily: fonts.mono, fontSize: 18, color: colors.ink },
  /** The 1RM on a Lifts row. */
  rowNumber: { fontFamily: fonts.semibold, fontSize: 26, letterSpacing: -0.8, color: colors.ink },
  /** The PR sheet's number, the app's loudest: bold (brand.md allows 700 for the PR). */
  prNumber: { fontFamily: fonts.bold, fontSize: 88, letterSpacing: -3.5, color: colors.ink },
  /** About 0.4 of the PR number, like the lift detail's 18 / 44. */
  prNumberUnit: { fontFamily: fonts.mono, fontSize: 32, color: colors.ink },
  /** "PR Board" on the Welcome screen. */
  brandName: { fontFamily: fonts.semibold, fontSize: 56, letterSpacing: -2.5, color: colors.ink },
  /** The Welcome screen's promise under the name. */
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.ink,
  },
} as const;

/** Layout sizes used everywhere: screen sides, tap targets, the header row. */
export const layout = {
  screenPadding: space.xl,
  tapTarget: 44,
  /** A screen's header row (back button, title): Lift detail, Edit lifts, errors. */
  headerMinHeight: 68,
  /**
   * Around a small text link ("Change", "See all"): a 13 pt mono line is about 17 tall,
   * so 16 above and below make the 44 pt minimum (HIG).
   */
  linkHitSlop: space.l,
} as const;
