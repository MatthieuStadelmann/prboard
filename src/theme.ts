import { type ArealWeight, resolveBoldTextWeight } from '@/utils/boldText';

/**
 * White pages and grey cards (brand.md, from 2026-12-15): the plates bring the colour,
 * one red marks the PR.
 */
export const colors = {
  ink: '#1A1915',
  /** Screens, sheets, outlined controls, text on ink, the white 5 kg plate. */
  paper: '#FFFFFF',
  /** Cards and fields: Dinamo's light grey. Muted text on it: 5.5:1. */
  card: '#EBEBEB',
  /** Secondary text and labels: 4.5:1 or more on paper and on card. */
  muted: '#5E5D57',
  /** The off track of a switch, a typed value's underline. */
  line: '#D2D1CA',
  inactive: '#B5B4AD',
  /** Pressed states, the disabled button, the locked chip: a step darker than card. */
  surface: '#DCDCDC',
  /**
   * Marker red. One job: marking PRs (and the logo; in the brand story it's the 25 kg
   * plate, which the app never suggests). Never on buttons; errors have their own red.
   */
  pr: '#C8261B',
  /**
   * Error red: error text, the edge of a refused field, and destructive actions ("Delete
   * log"). Never grey or ink (an error isn't secondary, nor ordinary text). Darker than
   * the PR red, and keeps its own shape (text with an icon, never a filled badge). 6.6:1
   * on paper, 5.5:1 on card.
   */
  error: '#B42318',
  /** Behind the long-press menu: ink at a quarter, the list still readable under it. */
  scrim: 'rgba(26, 25, 21, 0.25)',
} as const;

/**
 * Font families. In React Native each weight of a custom font is its own family, so
 * pick one of these instead of setting `fontWeight` (which would fall back to a
 * synthetic bold). ABC Areal for the UI and the numbers that matter; Areal Semi Mono
 * for labels, %, dates and units (brand.md).
 */
export const fonts = {
  regular: 'ABCAreal-Regular',
  /** Titles, names, buttons and the numbers that matter. Areal has no semibold. */
  medium: 'ABCAreal-Medium',
  /** Only the app's name on the Lifts screen and the PR sheet's number (brand.md). */
  bold: 'ABCAreal-Bold',
  /** Labels, %, dates, units. One weight in the design. */
  mono: 'ABCArealSemiMono-Regular',
} as const;

// As Dinamo ships them: the licence forbids converting the files to another format.
const AREAL_FILES = {
  regular: require('../assets/fonts/ABCAreal-Regular.ttf'),
  medium: require('../assets/fonts/ABCAreal-Medium.ttf'),
  bold: require('../assets/fonts/ABCAreal-Bold.ttf'),
};

const SEMI_MONO_FILES = {
  regular: require('../assets/fonts/ABCArealSemiMono-Regular.ttf'),
  medium: require('../assets/fonts/ABCArealSemiMono-Medium.ttf'),
};

/**
 * The files behind `fonts`, loaded once in `App.tsx`. Areal isn't in git: see the
 * README. With iOS Bold Text on, each family loads the next heavier file, so every style
 * gets bolder without changing (HIG: custom fonts must honour Bold Text); the mono
 * labels move to Semi Mono Medium. Read at launch: a change applies on the next one.
 */
export const buildFontFiles = (isBoldTextEnabled: boolean) => {
  const file = (weight: ArealWeight) =>
    AREAL_FILES[resolveBoldTextWeight(weight, isBoldTextEnabled)];
  return {
    [fonts.regular]: file('regular'),
    [fonts.medium]: file('medium'),
    [fonts.bold]: file('bold'),
    [fonts.mono]: isBoldTextEnabled ? SEMI_MONO_FILES.medium : SEMI_MONO_FILES.regular,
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
  /** Plates: the % table's chips and Lift detail's loaded bar. */
  plate: 6,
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
  /** Outlined buttons and toggles. */
  outline: 1,
  /** A refused field's edge. */
  invalid: 2,
} as const;

/**
 * A box in a form, grey on the white screen: the scheme's kg, sets and reps, Set 1RM's
 * set weight, the note. A refused value turns its edge to `colors.error`.
 */
export const field = {
  borderWidth: borderWidths.outline,
  borderColor: colors.card,
  backgroundColor: colors.card,
  borderRadius: radius.field,
} as const;

/** The line between two rows of a card: white on the grey. */
export const divider = {
  borderBottomWidth: borderWidths.hairline,
  borderBottomColor: colors.paper,
} as const;

/**
 * The text styles of the minimal design (sizes from the canvas artboards). Components
 * use these, never their own `fontSize`; a new size means a new role here.
 */
export const textStyles = {
  /** Screen titles: "Pick your lifts", "Back Squat". */
  title: {
    fontFamily: fonts.medium,
    fontSize: 34,
    // iOS Large Title is 34/41: two-line titles need the room.
    lineHeight: 41,
    letterSpacing: -1,
    color: colors.ink,
  },
  /** Smaller titles in a header next to a back button. */
  headerTitle: { fontFamily: fonts.medium, fontSize: 22, letterSpacing: -0.5, color: colors.ink },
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
  strong: { fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
  /** Small buttons and chips, a log's set: "Today", "Back Squat", "95 × 9". */
  strongSmall: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  /** A number in a row or a field: the % table's kg, steppers, the scheme's boxes. */
  value: { fontFamily: fonts.medium, fontSize: 20, letterSpacing: -0.3, color: colors.ink },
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
  /** Why a value was refused: "Max 400 kg". Areal, in error red. */
  error: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.error },
  /** Big numbers: the 1RM on the lift detail. */
  bigNumber: { fontFamily: fonts.medium, fontSize: 44, letterSpacing: -1.5, color: colors.ink },
  /** The unit after a big number, in ink so "155 kg" reads as one value. */
  bigNumberUnit: { fontFamily: fonts.mono, fontSize: 18, color: colors.ink },
  /** The 1RM on a Lifts row. */
  rowNumber: { fontFamily: fonts.medium, fontSize: 26, letterSpacing: -0.8, color: colors.ink },
  /** The PR sheet's number, the app's loudest: bold (brand.md allows 700 for the PR). */
  prNumber: { fontFamily: fonts.bold, fontSize: 88, letterSpacing: -3.5, color: colors.ink },
  /** About 0.4 of the PR number, like the lift detail's 18 / 44. */
  prNumberUnit: { fontFamily: fonts.mono, fontSize: 32, color: colors.ink },
  /** "PR Board" on the Welcome screen. */
  brandName: { fontFamily: fonts.medium, fontSize: 56, letterSpacing: -2.5, color: colors.ink },
  /** The Welcome screen's promise under the name. */
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.ink,
  },
} as const;

/** Something floating over the screen: the Undo bar, the long-press menu. */
export const floatingShadow = {
  shadowColor: colors.ink,
  shadowOpacity: 0.18,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
} as const;

/** Layout sizes used everywhere: screen sides, tap targets, the header row. */
export const layout = {
  screenPadding: space.xl,
  tapTarget: 44,
  /** A screen's header row (back button, title): Lift detail, errors. */
  headerMinHeight: 68,
  /** A lift's card on the Lifts list, and the "+ Add lift" card under them. */
  liftCardMinHeight: 76,
  /** The "Hide" a lift's card uncovers when swiped left (canvas B1). */
  swipeActionWidth: 88,
  /**
   * Around a small text link ("Change", "See all"): a 13 pt mono line is about 17 tall,
   * so 16 above and below make the 44 pt minimum (HIG).
   */
  linkHitSlop: space.l,
} as const;
