import { lightDarkColor } from './lightDarkColor';

/**
 * White pages and grey cards (brand.md, from 2026-12-15): the plates bring the colour,
 * one red marks the PR. The dark theme takes Hybrid Heroes' greys (canvas "PR Board —
 * Dark theme"): each colour is its light value, then its dark one.
 */
export const colors = {
  ink: lightDarkColor('#1A1915', '#EDEEEF'),
  /** Screens, outlined controls, text on ink. */
  paper: lightDarkColor('#FFFFFF', '#111212'),
  /** Bottom sheets and menus: in the dark a step lighter than the screen under them. */
  sheet: lightDarkColor('#FFFFFF', '#171819'),
  /** Cards on a screen: Hybrid Heroes' light grey. Muted text on it: 5.7:1, 5.3:1 in the dark. */
  card: lightDarkColor('#EDEEEF', '#1D1F20'),
  /** Fields, toggles and a sheet's cards: a card's grey, a step lighter in the dark. */
  control: lightDarkColor('#EDEEEF', '#242628'),
  /** Secondary text and labels: 4.5:1 or more on all of them. Hybrid Heroes' is `#868C90`, 4.46:1 on a dark field. */
  muted: lightDarkColor('#5E5D57', '#8C9296'),
  /** Disabled icons, a switch's off track, a typed value's underline, the bar. */
  inactive: lightDarkColor('#B5B4AD', '#5A5F62'),
  /** Pressed states, the disabled button, the locked chip: a step from card. */
  surface: lightDarkColor('#E2E4E5', '#242628'),
  /** Lines on a screen or a sheet. */
  rule: lightDarkColor('#EDEEEF', '#35383A'),
  /** Lines between a card's rows. */
  cardRule: lightDarkColor('#FFFFFF', '#35383A'),
  /**
   * Marker red. One job: marking PRs (and the logo; in the brand story it's the 25 kg
   * plate, which the app never suggests). Never on buttons; errors have their own red.
   * Brighter as text in the dark; the badge keeps its red, with white on it.
   */
  pr: lightDarkColor('#C8261B', '#E55644'),
  prBadge: '#C8261B',
  onPrBadge: '#FFFFFF',
  /**
   * Error red: error text, the edge of a refused field, and destructive actions ("Delete
   * log"). Never grey or ink (an error isn't secondary, nor ordinary text). Apart from
   * the PR red, and keeps its own shape (text with an icon, never a filled badge; the one
   * fill is the "Delete" a session uncovers when swiped, as in iOS lists). 6.6:1
   * on paper, 5.7:1 on card.
   */
  error: lightDarkColor('#B42318', '#FFBEB3'),
  /** Behind the long-press menu: the list still readable under it. */
  scrim: lightDarkColor('rgba(26, 25, 21, 0.25)', 'rgba(0, 0, 0, 0.5)'),
  shadow: '#1A1915',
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
  /** The ink line under the tab shown (Lift detail's Weights | Sessions). */
  selectedTab: 2,
} as const;

/**
 * A box in a form, grey on the white screen: the scheme's kg, sets and reps, Set 1RM's
 * set weight, the note. A refused value turns its edge to `colors.error`.
 */
export const field = {
  borderWidth: borderWidths.outline,
  borderColor: colors.control,
  backgroundColor: colors.control,
  borderRadius: radius.field,
} as const;

/** The line between two rows of a card. */
export const divider = {
  borderBottomWidth: borderWidths.hairline,
  borderBottomColor: colors.cardRule,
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
  /** Small sentences: the welcome footnote (iOS Footnote 13/18). */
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
  /** The day in Sessions' date column: "27". */
  dayOfMonth: { fontFamily: fonts.mono, fontSize: 17, color: colors.ink },
  /** Mono one size up: dates on log rows, the % column, the unit on a Lifts row. */
  labelLarge: { fontFamily: fonts.mono, fontSize: 14, color: colors.muted },
  /** The smallest mono, at the floor: column headers, badges, "AMRAP" after a set. */
  labelSmall: { fontFamily: fonts.mono, fontSize: 12, color: colors.muted },
  /** An underlined mono link in ink: "Change" next to the 1RM, "Hide from list". */
  link: {
    fontFamily: fonts.mono,
    fontSize: 13,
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
  shadowColor: colors.shadow,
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
  /** What a row uncovers when swiped left: a lift's "Hide" (canvas B1), a session's "Delete". */
  swipeActionWidth: 88,
  /**
   * Around a small text link ("Change", "Hide from list"): a 13 pt mono line is about 17 tall,
   * so 16 above and below make the 44 pt minimum (HIG).
   */
  linkHitSlop: space.l,
  /** Sessions' day column: "30" fits; larger text widens it. */
  dateColumnWidth: 24,
} as const;

/**
 * How things move: short, ease-out, never from nothing. The curve starts fast, so the
 * change shows the moment it's caused.
 */
export const motion = {
  /** A finger landing on a button. */
  pressMs: 120,
  /** Something appearing: the Undo bar, the long-press menu, a lift coming back. */
  enterMs: 200,
  /** Something leaving: a hidden lift, the Undo bar. */
  exitMs: 150,
  /** The other lifts closing or opening the gap. */
  moveMs: 250,
  /** Strong ease-out, as cubic-bezier control points. */
  easeOut: [0.23, 1, 0.32, 1],
  /** On-screen movement, as cubic-bezier control points. */
  easeInOut: [0.77, 0, 0.175, 1],
  pressedScale: 0.97,
  /** The long-press menu grows from this, out of the card it belongs to. */
  menuStartScale: 0.95,
} as const;
