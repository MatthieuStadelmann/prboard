import type { LiftKey } from './lifts';

// Rules: docs/requirements.md, section 7. Distances are metres seen from the lifter's right
// side: x grows forward from the middle of the foot, y up from the floor.

export type Point = { x: number; y: number };

export type BodyPosition = {
  hip: Point;
  bar: Point;
  /** How far the back leans forward. */
  torsoDegrees: number;
  /** Where the upper arm points: 0 hangs down, 90 forward. */
  upperArmDegrees?: number;
  /** 0 = straight arm, 1 = the elbow sits where `upperArmDegrees` points. */
  elbowBend?: number;
  heelLiftDegrees?: number;
  /** The split of a jerk: how far each foot has moved. */
  frontFootX?: number;
  backFootX?: number;
  backHeelLiftDegrees?: number;
  feetOffFloor?: number;
};

export type KeyPosition = { seconds: number; body: BodyPosition };

/** What the bar comes from. A lift off the floor has none. */
export type Station = 'rack' | 'bench' | 'pullUpBar';

export type Movement = {
  /** From the first position to the last, in order. */
  keyPositions: readonly KeyPosition[];
  /** The moment that shows the lift best when nothing moves. */
  stillAtSeconds: number;
  station?: Station;
  /** Draws a line at knee height in the catch: full squat or above parallel. */
  showsCatchDepth?: boolean;
};

const at = (seconds: number, body: BodyPosition): KeyPosition => ({ seconds, body });

const cleanSetup: BodyPosition = {
  hip: { x: -0.354, y: 0.5 },
  bar: { x: 0.03, y: 0.225 },
  torsoDegrees: 56,
};
const barAtKnee: BodyPosition = {
  hip: { x: -0.344, y: 0.76 },
  bar: { x: 0.02, y: 0.52 },
  torsoDegrees: 52,
};
const cleanPull = [
  at(0, cleanSetup),
  at(0.5, cleanSetup),
  at(1.15, barAtKnee),
  at(1.5, { hip: { x: -0.1, y: 0.86 }, bar: { x: 0.05, y: 0.8 }, torsoDegrees: 10 }),
  at(1.7, {
    hip: { x: -0.02, y: 0.99 },
    bar: { x: 0.08, y: 1 },
    torsoDegrees: -6,
    upperArmDegrees: -20,
    elbowBend: 0.3,
    heelLiftDegrees: 24,
  }),
];

const snatchSetup: BodyPosition = {
  hip: { x: -0.372, y: 0.455 },
  bar: { x: 0.03, y: 0.225 },
  torsoDegrees: 62,
};
const snatchPull = [
  at(0, snatchSetup),
  at(0.5, snatchSetup),
  at(1.15, { hip: { x: -0.359, y: 0.713 }, bar: { x: 0.02, y: 0.52 }, torsoDegrees: 57 }),
  at(1.5, { hip: { x: -0.1, y: 0.86 }, bar: { x: 0.05, y: 0.89 }, torsoDegrees: 10 }),
  at(1.7, {
    hip: { x: -0.02, y: 0.99 },
    bar: { x: 0.09, y: 1.1 },
    torsoDegrees: -6,
    upperArmDegrees: -20,
    elbowBend: 0.3,
    heelLiftDegrees: 24,
  }),
];

const barOnShoulders: BodyPosition = {
  hip: { x: -0.05, y: 0.932 },
  bar: { x: 0.045, y: 1.445 },
  torsoDegrees: 2,
  upperArmDegrees: 65,
  elbowBend: 1,
};
const frontSquatHalfway: BodyPosition = {
  hip: { x: -0.17, y: 0.62 },
  bar: { x: 0.04, y: 1.115 },
  torsoDegrees: 16,
  upperArmDegrees: 80,
  elbowBend: 1,
};
const frontSquatBottom: BodyPosition = {
  hip: { x: -0.17, y: 0.305 },
  bar: { x: 0.025, y: 0.805 },
  torsoDegrees: 14,
  upperArmDegrees: 82,
  elbowBend: 1,
};

const barOnBack: BodyPosition = {
  hip: { x: -0.05, y: 0.932 },
  bar: { x: -0.08, y: 1.455 },
  torsoDegrees: 4,
  upperArmDegrees: -15,
  elbowBend: 1,
};
const backSquatHalfway: BodyPosition = {
  ...barOnBack,
  hip: { x: -0.24, y: 0.62 },
  bar: { x: -0.055, y: 1.09 },
  torsoDegrees: 30,
};
const backSquatBottom: BodyPosition = {
  ...barOnBack,
  hip: { x: -0.23, y: 0.32 },
  bar: { x: -0.025, y: 0.79 },
  torsoDegrees: 32,
};

const wideGripOverhead: BodyPosition = {
  hip: { x: -0.04, y: 0.932 },
  bar: { x: 0.015, y: 1.895 },
  torsoDegrees: 3,
};
const overheadSquatHalfway: BodyPosition = {
  hip: { x: -0.17, y: 0.62 },
  bar: { x: 0.02, y: 1.555 },
  torsoDegrees: 18,
};
const overheadSquatBottom: BodyPosition = {
  hip: { x: -0.17, y: 0.305 },
  bar: { x: 0.02, y: 1.235 },
  torsoDegrees: 20,
};

const barPassingFace: BodyPosition = {
  hip: { x: -0.05, y: 0.932 },
  bar: { x: 0.09, y: 1.68 },
  torsoDegrees: -2,
  upperArmDegrees: 65,
  elbowBend: 0.75,
};
const lockedOut: BodyPosition = {
  hip: { x: -0.05, y: 0.932 },
  bar: { x: -0.01, y: 1.99 },
  torsoDegrees: 2,
};

const dipAndDrive = [
  at(0, barOnShoulders),
  at(0.6, barOnShoulders),
  at(0.95, {
    ...barOnShoulders,
    hip: { x: -0.05, y: 0.83 },
    bar: { x: 0.035, y: 1.345 },
    torsoDegrees: 0,
  }),
  at(1.2, {
    hip: { x: -0.03, y: 0.985 },
    bar: { x: 0.06, y: 1.54 },
    torsoDegrees: 0,
    upperArmDegrees: 60,
    elbowBend: 1,
    heelLiftDegrees: 20,
  }),
];
const splitCatch: BodyPosition = {
  hip: { x: -0.05, y: 0.8 },
  bar: { x: -0.03, y: 1.855 },
  torsoDegrees: 1,
  frontFootX: 0.36,
  backFootX: -0.5,
  backHeelLiftDegrees: 45,
};
const jerk = [
  ...dipAndDrive,
  at(1.5, splitCatch),
  at(2.1, splitCatch),
  at(2.6, {
    hip: { x: -0.07, y: 0.87 },
    bar: { x: -0.04, y: 1.925 },
    torsoDegrees: 1,
    frontFootX: 0.1,
    backFootX: -0.42,
    backHeelLiftDegrees: 40,
  }),
  at(3.1, lockedOut),
  at(4.1, lockedOut),
];

const clean = [
  ...cleanPull,
  at(1.95, {
    hip: { x: -0.14, y: 0.74 },
    bar: { x: 0.07, y: 1.12 },
    torsoDegrees: 14,
    upperArmDegrees: -20,
    elbowBend: 0.7,
    heelLiftDegrees: 8,
  }),
  at(2.2, {
    hip: { x: -0.17, y: 0.46 },
    bar: { x: 0.03, y: 0.965 },
    torsoDegrees: 14,
    upperArmDegrees: 70,
    elbowBend: 1,
  }),
  at(2.45, frontSquatBottom),
  at(2.75, frontSquatBottom),
  at(3.2, frontSquatHalfway),
  at(3.75, barOnShoulders),
];
const CLEAN_TO_JERK_SECONDS = 3.8;

const powerCleanCatch: BodyPosition = {
  hip: { x: -0.15, y: 0.69 },
  bar: { x: 0.03, y: 1.195 },
  torsoDegrees: 12,
  upperArmDegrees: 82,
  elbowBend: 1,
};
const powerSnatchCatch: BodyPosition = {
  hip: { x: -0.14, y: 0.69 },
  bar: { x: 0.015, y: 1.635 },
  torsoDegrees: 14,
};

const standingWithBar: BodyPosition = {
  hip: { x: -0.04, y: 0.935 },
  bar: { x: 0.05, y: 0.885 },
  torsoDegrees: -2,
};
const barAboveKnee: BodyPosition = {
  hip: { x: -0.17, y: 0.87 },
  bar: { x: 0.045, y: 0.78 },
  torsoDegrees: 22,
};

const benchArmsStraight: BodyPosition = {
  hip: { x: 0.14, y: 0.5 },
  bar: { x: -0.32, y: 1.02 },
  torsoDegrees: -90,
  upperArmDegrees: 30,
  frontFootX: 0.52,
  backFootX: 0.52,
};
const barOnChest: BodyPosition = {
  ...benchArmsStraight,
  bar: { x: -0.25, y: 0.62 },
  upperArmDegrees: 40,
  elbowBend: 0.55,
};

const deadHang: BodyPosition = {
  hip: { x: -0.02, y: 0.97 },
  bar: { x: 0.03, y: 2.02 },
  torsoDegrees: 0,
  heelLiftDegrees: 30,
  feetOffFloor: 0.09,
};
const chinOverBar: BodyPosition = {
  ...deadHang,
  hip: { x: -0.03, y: 1.365 },
  torsoDegrees: -8,
  upperArmDegrees: 15,
  elbowBend: 0.6,
  feetOffFloor: 0.485,
};

const buildSquat = (top: BodyPosition, halfway: BodyPosition, bottom: BodyPosition) => [
  at(0, top),
  at(0.6, top),
  at(1.25, halfway),
  at(1.9, bottom),
  at(2.1, bottom),
  at(2.7, halfway),
  at(3.3, top),
  at(4.1, top),
];

/** How each lift moves, for the figure on Lift detail's Movement tab. */
export const MOVEMENTS: Record<LiftKey, Movement> = {
  backSquat: {
    keyPositions: buildSquat(barOnBack, backSquatHalfway, backSquatBottom),
    stillAtSeconds: 2,
    station: 'rack',
  },
  frontSquat: {
    keyPositions: buildSquat(barOnShoulders, frontSquatHalfway, frontSquatBottom),
    stillAtSeconds: 2,
    station: 'rack',
  },
  strictPress: {
    keyPositions: [
      at(0, barOnShoulders),
      at(0.6, barOnShoulders),
      at(1.2, barPassingFace),
      at(1.8, lockedOut),
      at(2.3, lockedOut),
      at(2.8, barPassingFace),
      at(3.3, barOnShoulders),
      at(3.8, barOnShoulders),
    ],
    stillAtSeconds: 1.2,
    station: 'rack',
  },
  benchPress: {
    keyPositions: [
      at(0, benchArmsStraight),
      at(0.6, benchArmsStraight),
      at(1.6, barOnChest),
      at(1.8, barOnChest),
      at(2.7, benchArmsStraight),
      at(3.4, benchArmsStraight),
    ],
    stillAtSeconds: 0.3,
    station: 'bench',
  },
  deadlift: {
    keyPositions: [
      at(0, cleanSetup),
      at(0.5, cleanSetup),
      at(1.2, barAtKnee),
      at(1.55, barAboveKnee),
      at(1.9, standingWithBar),
      at(2.5, standingWithBar),
      at(2.8, barAboveKnee),
      at(3.1, barAtKnee),
      at(3.7, cleanSetup),
      at(4.2, cleanSetup),
    ],
    stillAtSeconds: 1.2,
  },
  strictPullUp: {
    keyPositions: [
      at(0, deadHang),
      at(0.5, deadHang),
      at(1.5, chinOverBar),
      at(1.8, chinOverBar),
      at(2.8, deadHang),
      at(3.3, deadHang),
    ],
    stillAtSeconds: 1.7,
    station: 'pullUpBar',
  },
  pushPress: {
    keyPositions: [
      ...dipAndDrive,
      at(1.6, lockedOut),
      at(2.3, lockedOut),
      at(2.75, barPassingFace),
      at(3.2, barOnShoulders),
      at(3.8, barOnShoulders),
    ],
    stillAtSeconds: 0.95,
    station: 'rack',
  },
  thruster: {
    keyPositions: [
      at(0, barOnShoulders),
      at(0.6, barOnShoulders),
      at(1.25, frontSquatHalfway),
      at(1.9, frontSquatBottom),
      at(2.1, frontSquatBottom),
      at(2.55, frontSquatHalfway),
      at(2.95, {
        hip: { x: -0.03, y: 0.97 },
        bar: { x: 0.06, y: 1.54 },
        torsoDegrees: 0,
        upperArmDegrees: 60,
        elbowBend: 1,
        heelLiftDegrees: 12,
      }),
      at(3.3, lockedOut),
      at(3.8, lockedOut),
      at(4.2, barPassingFace),
      at(4.6, barOnShoulders),
      at(5.1, barOnShoulders),
    ],
    stillAtSeconds: 2,
    station: 'rack',
  },
  snatch: {
    keyPositions: [
      ...snatchPull,
      at(1.95, {
        hip: { x: -0.1, y: 0.78 },
        bar: { x: 0.16, y: 1.37 },
        torsoDegrees: 8,
        upperArmDegrees: 40,
        elbowBend: 0.3,
        heelLiftDegrees: 8,
      }),
      at(2.2, { hip: { x: -0.16, y: 0.46 }, bar: { x: 0.02, y: 1.37 }, torsoDegrees: 18 }),
      at(2.45, overheadSquatBottom),
      at(2.75, overheadSquatBottom),
      at(3.2, overheadSquatHalfway),
      at(3.75, wideGripOverhead),
      at(4.9, wideGripOverhead),
    ],
    stillAtSeconds: 2.6,
    showsCatchDepth: true,
  },
  powerSnatch: {
    keyPositions: [
      ...snatchPull,
      at(1.95, {
        hip: { x: -0.07, y: 0.9 },
        bar: { x: 0.16, y: 1.55 },
        torsoDegrees: 4,
        upperArmDegrees: 40,
        elbowBend: 0.3,
        heelLiftDegrees: 12,
      }),
      at(2.2, { hip: { x: -0.13, y: 0.73 }, bar: { x: 0.015, y: 1.665 }, torsoDegrees: 14 }),
      at(2.45, powerSnatchCatch),
      at(2.75, powerSnatchCatch),
      at(3.4, wideGripOverhead),
      at(4.9, wideGripOverhead),
    ],
    stillAtSeconds: 2.6,
    showsCatchDepth: true,
  },
  clean: {
    keyPositions: [...clean, at(4.9, barOnShoulders)],
    stillAtSeconds: 2.6,
    showsCatchDepth: true,
  },
  powerClean: {
    keyPositions: [
      ...cleanPull,
      at(1.95, {
        hip: { x: -0.06, y: 0.9 },
        bar: { x: 0.08, y: 1.27 },
        torsoDegrees: 2,
        upperArmDegrees: -25,
        elbowBend: 0.8,
        heelLiftDegrees: 14,
      }),
      at(2.2, {
        hip: { x: -0.14, y: 0.72 },
        bar: { x: 0.035, y: 1.225 },
        torsoDegrees: 12,
        upperArmDegrees: 72,
        elbowBend: 1,
      }),
      at(2.45, powerCleanCatch),
      at(2.75, powerCleanCatch),
      at(3.4, barOnShoulders),
      at(4.9, barOnShoulders),
    ],
    stillAtSeconds: 2.6,
    showsCatchDepth: true,
  },
  cleanAndJerk: {
    keyPositions: [
      ...clean,
      ...jerk.slice(1).map(({ seconds, body }) => at(seconds + CLEAN_TO_JERK_SECONDS, body)),
    ],
    stillAtSeconds: 5.6,
  },
  jerk: { keyPositions: jerk, stillAtSeconds: 1.8, station: 'rack' },
  overheadSquat: {
    keyPositions: buildSquat(wideGripOverhead, overheadSquatHalfway, overheadSquatBottom),
    stillAtSeconds: 2,
    station: 'rack',
  },
};
