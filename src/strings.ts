// Every text the user sees. One file for now; real i18n (German) comes later.
import type { LiftGroup, LiftKey } from '@/domain/lifts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const strings = {
  common: {
    /** A load drawn on the bar: Lift detail's 1RM, the PR sheet's new one. */
    loadedBar: {
      /** Names the bar: it's picked in the lift settings sheet, off this screen. */
      perSide: (barKg: number) => `Per side · ${barKg} kg bar`,
      /** When the plates can't make the load: the bar is still named. */
      barOnly: (barKg: number) => `${barKg} kg bar`,
      label: (load: string, barKg: number, plates: string) =>
        `${load} on the ${barKg} kg bar: ${plates} per side`,
      emptyBarLabel: (barKg: number) => `The empty ${barKg} kg bar`,
    },
    back: 'Back',
    yes: 'Yes',
    no: 'No',
    close: 'Close',
    kg: 'kg',
    /** A weight with nothing typed. */
    empty: '—',
    months: MONTHS,
    monthNames: MONTH_NAMES,
    tested: (day: string) => `Tested ${day}`,
    estimated: (day: string) => `Estimated ${day}`,
    decrease: (label: string) => `Less ${label}`,
    increase: (label: string) => `More ${label}`,
    /** Between a weight and its reps: "113.5 × 5". */
    times: '×',
    /** Between items on one line: "20 · 10 · 2.5", "12 Nov · Felt heavy". */
    separator: ' · ',
    percent: (percent: number) => `${percent}%`,
    readFailure: {
      title: "Couldn't read your data",
      body: 'Something went wrong on this phone. Your data is still there: try again.',
      retry: 'Try again',
    },
    writeFailure: {
      title: "Couldn't save",
      body: 'Something went wrong on this phone. Try again.',
    },
  },
  lifts: {
    names: {
      backSquat: 'Back Squat',
      frontSquat: 'Front Squat',
      strictPress: 'Strict Press',
      benchPress: 'Bench Press',
      deadlift: 'Deadlift',
      strictPullUp: 'Strict Pull-Up',
      pushPress: 'Push Press',
      thruster: 'Thruster',
      overheadSquat: 'Overhead Squat',
      snatch: 'Snatch',
      powerSnatch: 'Power Snatch',
      clean: 'Clean',
      powerClean: 'Power Clean',
      cleanAndJerk: 'Clean & Jerk',
      jerk: 'Jerk',
    } satisfies Record<LiftKey, string>,
    /** Under the figure on Lift detail's Movement tab (section 7). */
    movements: {
      backSquat: 'Squat with the bar on your upper back.',
      frontSquat: 'Squat with the bar on the front of your shoulders.',
      strictPress: 'Press the bar overhead with straight legs.',
      benchPress: 'Lower the bar to your chest and press it back up.',
      deadlift: 'Lift the bar from the floor to your hips.',
      strictPullUp: 'Pull from a full hang until your chin is over the bar.',
      pushPress: 'Dip your knees and drive the bar overhead. Your feet stay put.',
      thruster: 'A front squat and a press in one move.',
      overheadSquat: 'Squat with the bar held overhead.',
      snatch: 'Floor to overhead in one move. You catch the bar in a full squat.',
      powerSnatch: 'Floor to overhead in one move. You catch the bar above parallel.',
      clean: 'Floor to shoulders. You catch the bar in a full squat.',
      powerClean: 'Floor to shoulders. You catch the bar above parallel.',
      cleanAndJerk: 'Floor to shoulders, stand up, then overhead.',
      jerk: 'Shoulders to overhead. You catch the bar in a split.',
    } satisfies Record<LiftKey, string>,
    /** The Lifts list's tabs, and the headings in Add lift. */
    groups: { strength: 'Strength', olympic: 'Olympic' } satisfies Record<LiftGroup, string>,
    list: {
      title: 'PR Board',
      setOneRepMax: 'Set 1RM',
      openHint: 'Opens the percentages and sessions',
      /** Above the name: the day of the lift's last log (section 7). */
      lastLifted: (day: string) => `Last ${day}`,
      /** VoiceOver's name for the two tabs. */
      tabs: 'Lift groups',
      /** A tab's last row, shown only while one of its lifts is hidden (section 7). */
      addLift: 'Add lift',
      addLiftHint: 'Shows the lifts not on your list',
      /** A row's long-press menu; "Hide" is its VoiceOver action. */
      hideFromList: 'Hide from list',
      hide: 'Hide',
      /** The ink bar after a hide: "Strict Press hidden · Undo". */
      hidden: (lift: string) => `${lift} hidden`,
      undo: 'Undo',
      undoLabel: (lift: string) => `Undo, put ${lift} back on the list`,
      /** Local dev builds only: never shipped, so it stays English. */
      devRestartOnboarding: {
        link: 'Dev · Back to onboarding',
        title: 'Erase everything?',
        body: 'Deletes every lift, 1RM and log on this phone, then opens onboarding.',
        cancel: 'Cancel',
        erase: 'Erase',
      },
      devFillTestData: {
        link: 'Dev · Fill with test data',
        title: 'Fill with test data?',
        body: 'Adds a 1RM and ten weeks of sessions to every lift on the list.',
        cancel: 'Cancel',
        fill: 'Fill',
      },
      devShowAmrapSheet: {
        link: 'Dev · Show AMRAP sheet',
        noOneRepMax: 'Set a 1RM on a barbell lift first.',
        noOffer: 'That AMRAP brought the PR sheet or nothing: no AMRAP sheet.',
      },
    },
    /** The Add lift sheet: the hidden lifts, and what each brings back. */
    add: {
      title: 'Add a lift',
      addLabel: (lift: string) => `Add ${lift}`,
      sessions: (count: number) => (count === 1 ? '1 session' : `${count} sessions`),
    },
  },
  oneRepMaxField: {
    setWeight: (lift: string) => `${lift} set weight in kg`,
    setReps: 'reps',
    /** Pull-ups, under the set: the weight counts the belt only (section 1). */
    beltOnly: 'Weight on the belt only.',
    /** Over the big number the set gives (section 2). */
    result: '1RM',
    /** The estimate's stepper, for VoiceOver ("1RM" reads as "one R M"). */
    estimateLabel: 'Estimated one-rep max',
  },
  liftDetail: {
    /** The "…" in the top bar. */
    settings: 'Lift settings',
    changeOneRepMax: 'Change 1RM',
    percentTable: {
      percent: '%',
      kg: 'kg',
      perSide: 'per side',
      onBelt: 'kg on belt',
      /** One VoiceOver stop per row: "80%, 112.5 kg, 20, 20, 5, 1.25 per side". */
      /** Rows on the same weight are one: "60–85%" (section 3). */
      range: (from: number, to: number) => (from === to ? `${from}%` : `${from}–${to}%`),
      rowLabel: {
        /** The range as VoiceOver should say it: "60 to 85%". */
        range: (from: number, to: number) => (from === to ? `${from}%` : `${from} to ${to}%`),
        plates: (range: string, load: string, plates: string) =>
          `${range}, ${load}, ${plates} per side`,
        emptyBar: (range: string, load: string) => `${range}, ${load}, empty bar`,
        onBelt: (range: string, load: string) => `${range}, ${load} on the belt`,
      },
    },
    emptyBar: 'Empty bar',
    noOneRepMax: {
      title: 'No 1RM yet',
      body: "Set one to see your percentages and plates. Don't know it? Log a session and PR Board offers one from your sets.",
      /** Olympic lifts: only a single gives a 1RM (section 2). */
      bodyOlympic:
        'Set one to see your percentages and plates. Or log a single and PR Board offers it as your 1RM.',
      cta: 'Set 1RM',
    },
    /** Replaces the pull-ups' table while the bodyweight isn't known (section 3). */
    needsBodyweight: {
      title: 'Add your bodyweight',
      body: 'Pull-up percentages count your bodyweight and the belt together.',
      cta: 'Add bodyweight',
    },
    /** Pull-ups with a small 1RM: weights on the belt and how heavy each is (section 3). */
    beltTable: {
      onBelt: 'kg on belt',
      percent: '% 1RM',
      rowLabel: (load: string, percent: number) => `${load} on the belt, ${percent}% of your 1RM`,
    },
    /** Under either pull-up table. */
    countsBodyweight: (bodyweight: string) =>
      `Percentages count your bodyweight (${bodyweight}) and the belt.`,
    logSession: 'Log session',
    /** Underline tabs under the 1RM (section 7). */
    tabs: {
      label: 'Lift detail',
      weights: 'Weights',
      sessions: 'Sessions',
      /** VoiceOver: "Sessions, 11 logged". */
      sessionsLabel: (count: number) => `Sessions, ${count} logged`,
      movement: 'Movement',
    },
    /** VoiceOver, on the moving figure. */
    movement: { play: 'Play the movement', pause: 'Pause the movement' },
    noSessions: 'No sessions yet',
  },
  appSettings: {
    title: 'Settings',
    theme: 'Theme',
    themes: { auto: 'Auto', light: 'Light', dark: 'Dark' },
    olympicLifts: 'Olympic lifts',
    /** Under "Olympic lifts" while No is picked. */
    olympicLiftsHiddenNote: 'Nothing is deleted. Your 1RMs and sessions come back with Yes.',
    sendFeedback: 'Send feedback',
    feedbackEmail: 'hello@prboard.app',
    privacyPolicy: 'Privacy policy',
    privacyPolicyPage: 'prboard.app/privacy',
  },
  /** The sheet behind Lift detail's "…" (section 7). */
  liftSettings: {
    barWeight: 'Bar weight',
    bar20: '20 kg',
    bar15: '15 kg',
    /** Not on the last lift on the list. */
    showLift: 'Show on home screen',
    /** Under "Show on home screen" while No is picked. */
    hiddenNote: 'Nothing is deleted. You can bring it back anytime from Add lift.',
  },
  sessionSummaries: {
    pr: 'PR',
    /** After the log's set when that set was the AMRAP: "95 × 9 AMRAP". */
    amrap: 'AMRAP',
    repRecord: (reps: number) => `${reps}RM PR`,
    /** What VoiceOver reads for the badges. */
    prLabel: 'Personal record',
    repRecordLabel: (reps: number) => `${reps}-rep record`,
  },
  logSession: {
    eyebrow: 'Log session',
    editEyebrow: 'Edit log',
    today: 'Today',
    day: 'Date',
    scheme: { sets: 'Sets', reps: 'Reps', percent: '% 1RM', kg: 'kg', beltKg: 'kg on belt' },
    stepperLabels: {
      sets: 'sets',
      reps: 'reps',
      percent: 'percent',
      setWeight: (n: number) => `weight, set ${n}`,
      setReps: (n: number) => `reps, set ${n}`,
    },
    /** Under a typed number that was refused. */
    countRange: {
      sets: (min: number, max: number) => `${min} to ${max} sets`,
      reps: (min: number, max: number) => `${min} to ${max} reps`,
      percent: (min: number, max: number) => `${min} to ${max}%`,
    },
    /** Beside the "% | kg" switch, in both modes: which 1RM the % is of (section 4). */
    currentOneRepMax: (load: string) => `1RM ${load}`,
    weightMode: { label: 'How the weight is set', percent: '%', kg: 'kg' },
    setLabel: (n: number) => `Set ${n}`,
    /** The last set's name when it's the AMRAP, instead of "Set 3". */
    amrap: 'AMRAP',
    lastSetAmrap: 'Last set AMRAP',
    note: 'Note',
    notePlaceholder: 'How did it feel?',
    noteCount: (length: number, max: number) => `${length} / ${max}`,
    save: 'Save session',
    saveEdit: 'Save changes',
    delete: 'Delete log',
    discard: {
      title: 'Discard this log?',
      discard: 'Discard',
      keepEditing: 'Keep editing',
    },
    deleteConfirm: {
      title: 'Delete this log?',
      restores: (removed: string, restored: string) =>
        `This log set your 1RM (${removed}). Deleting it brings back ${restored}.`,
      leavesNone: (removed: string) =>
        `This log set your 1RM (${removed}). Deleting it leaves no 1RM.`,
      cancel: 'Cancel',
      delete: 'Delete',
    },
  },
  prOffer: {
    firstOneRepMax: {
      eyebrow: 'First 1RM',
      /** Names the set the 1RM comes from, and what saving it does. */
      body: {
        estimated: (set: string) =>
          `Estimated from ${set}. Save it to see your weights for every percentage.`,
        tested: (set: string) =>
          `Your heaviest single, ${set}. Save it to see your weights for every percentage.`,
      },
      /** Says how the 1RM is stored. */
      cta: {
        estimated: 'Save as estimated 1RM',
        tested: 'Save as tested 1RM',
      },
    },
    newOneRepMax: {
      eyebrow: 'New PR',
      body: (previous: string) => `Your 1RM was ${previous}.`,
      cta: 'Update 1RM',
    },
    /** A new heaviest single while the 1RM is estimated, even at or below it. */
    heaviestSingle: {
      eyebrow: { first: 'First tested 1RM', later: 'New PR' },
      single: {
        first: 'Your first real single.',
        later: (previous: string) => `Heavier than your ${previous} single.`,
      },
      estimate: {
        higher: (estimate: string, single: string) =>
          `Your estimate is higher: ${estimate}. Saving it sets your percentages from ${single}.`,
        hit: 'You hit your estimate. Saving it marks your 1RM as tested.',
      },
      cta: 'Save as tested 1RM',
    },
  },
  /** The AMRAP sheet after a save (section 5): an AMRAP well above what the % predicts. */
  amrapOffer: {
    /** "Back Squat · AMRAP 120 × 8". */
    eyebrow: (lift: string, set: string) => `${lift} · AMRAP ${set}`,
    title: 'Your 1RM may be too low',
    estimate: 'Estimated 1RM',
    /** Under the stepper: "Was 140 kg · +12 kg". */
    was: (previous: string, gain: string) => `Was ${previous} · +${gain}`,
    /** 9 reps or more: the estimate counts 8 (section 2). */
    cta: (load: string) => `Save ${load}`,
  },
  setOneRepMax: {
    /** Under the lift's name, the same in every state, so the sheet never jumps (section 2). */
    lead: (maxReps: number) => `Type a single or a set of up to ${maxReps} reps.`,
    /** Says why there are no reps to pick (section 2). */
    leadOlympic: "Type your heaviest single. Longer sets don't predict an Olympic lift's 1RM well.",
    cta: (load: string | null) => (load ? `Save ${load}` : 'Save 1RM'),
  },
  typedWeight: {
    aboveMax: 'Max 400 kg',
    belowLightestBar: 'The lightest bar is 15 kg',
    notANumber: 'Type a number',
    noPlateMakesIt: 'No plate makes that weight',
    bodyweightOutOfRange: 'Type 30 to 250 kg',
  },
  /** The bodyweight field: Set 1RM, a first pull-up log, the lift settings. */
  bodyweight: {
    label: 'Your bodyweight in kg',
    unit: 'kg bodyweight',
    /** Over the field in Log session, the first time only. */
    ask: 'Your 1RM and percentages need your bodyweight',
  },
  onboarding: {
    welcome: {
      title: 'PR Board',
      tagline: 'Your strength log, built for the box.',
      footnote: 'Free. No account, no ads, no tracking.',
      cta: 'Get started',
    },
  },
} as const;
