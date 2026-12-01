// Every text the user sees. One file for now; real i18n (German) comes later.
import type { LiftKey } from '@/domain/lifts';

export const strings = {
  lifts: {
    names: {
      backSquat: 'Back Squat',
      frontSquat: 'Front Squat',
      strictPress: 'Strict Press',
      benchPress: 'Bench Press',
      deadlift: 'Deadlift',
      strictPullUp: 'Strict Pull-Up',
    } satisfies Record<LiftKey, string>,
  },
} as const;
