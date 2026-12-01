// Every text the user sees. One file for now; real i18n (German) comes later.
import type { LiftKey } from '@/domain/lifts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const strings = {
  common: {
    back: 'Back',
    kg: 'kg',
    bodyweight: 'Bodyweight',
    months: MONTHS,
    tested: (day: string) => `Tested ${day}`,
    estimated: (day: string) => `Estimated ${day}`,
    decrease: (label: string) => `Less ${label}`,
    increase: (label: string) => `More ${label}`,
  },
  lifts: {
    names: {
      backSquat: 'Back Squat',
      frontSquat: 'Front Squat',
      strictPress: 'Strict Press',
      benchPress: 'Bench Press',
      deadlift: 'Deadlift',
      strictPullUp: 'Strict Pull-Up',
    } satisfies Record<LiftKey, string>,
    list: {
      title: 'Lifts',
      edit: 'Edit',
      noOneRepMax: 'No 1RM yet',
    },
    edit: {
      title: 'Edit lifts',
      subtitle: 'Hidden lifts keep their 1RMs and sessions. Tick them to bring them back.',
      cta: 'Save',
      ctaNone: 'Pick at least one lift',
    },
  },
  oneRepMaxField: {
    estimateFromSet: 'Estimate from a set',
    knowMyOneRepMax: 'I know my 1RM',
    setWeight: (lift: string) => `${lift} set weight in kg`,
    setReps: 'reps',
    empty: '—',
  },
  liftDetail: {
    barWeight: 'Bar weight',
    bar20: 'Bar 20',
    bar15: '15',
    change: 'Change',
    changeOneRepMax: 'Change 1RM',
    percentTable: { percent: '%', kg: 'kg', perSide: 'per side', onBelt: 'on the belt' },
    emptyBar: 'Empty bar',
    noOneRepMax: {
      title: 'No 1RM yet',
      body: 'Set one to see your percentages and plates.',
      cta: 'Set 1RM',
    },
    lastSessions: 'Last sessions',
    noSessions: 'No sessions yet',
    pr: 'PR',
  },
  setOneRepMax: {
    title: 'Your 1RM',
    cta: 'Save 1RM',
  },
  typedWeight: {
    aboveMax: 'Max 400 kg',
    belowLightestBar: 'The lightest bar is 15 kg',
    notANumber: 'Type a number',
  },
  onboarding: {
    welcome: {
      title: 'PR Board',
      body: 'Your percentages, your plates and your PRs, for the strength part of class.',
      footnote: 'Free. No account. Everything stays on your phone.',
      cta: 'Get started',
    },
    pickLifts: {
      step: '1 of 2',
      title: 'Pick your lifts',
      subtitle: 'The ones your box programmes. Change them any time.',
      cta: (count: number) => `Continue · ${count} ${count === 1 ? 'lift' : 'lifts'}`,
      ctaNone: 'Pick at least one lift',
    },
    oneRepMaxes: {
      step: '2 of 2',
      title: 'Your 1RMs',
      subtitle: "Best guess is fine. Leave it empty if you don't know.",
      cta: 'Start using PR Board',
    },
  },
} as const;
