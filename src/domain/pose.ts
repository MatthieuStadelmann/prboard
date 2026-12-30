import type { BodyPosition, Movement, Point } from './movements';

export const LIMBS = { shin: 0.43, thigh: 0.43, torso: 0.5, upperArm: 0.29, arm: 0.56 } as const;

export type Leg = { heel: Point; toe: Point; ankle: Point; knee: Point };

export type Pose = {
  hip: Point;
  shoulder: Point;
  elbow: Point;
  head: Point;
  bar: Point;
  backLeg: Leg;
  frontLeg: Leg;
};

/** One number of the body over time, with how fast it changes at each key position. */
type Track = { values: number[]; slopes: number[] };

type TrackName = 'hipX' | 'hipY' | 'barX' | 'barY' | Exclude<keyof BodyPosition, 'hip' | 'bar'>;

export type Timeline = {
  durationSeconds: number;
  /** False for a lift that ends with the bar somewhere else than it started. */
  endsWhereItStarts: boolean;
  seconds: number[];
  tracks: Record<TrackName, Track>;
};

const TOE = { x: 0.15, y: 0.035 };
const TOE_TO_HEEL = 0.25;
const TOE_TO_ANKLE = { x: -0.21, y: 0.05 };
const NECK_AND_HEAD = 0.215;
const FACE_FORWARD = 0.015;
const STEP_HEIGHT = 0.12;
const LYING_DOWN_DEGREES = -45;
const FULL_SPLIT = { front: 0.36, back: -0.5 };

/**
 * Steepness at each key position, for a curve that never swings past a position (monotone
 * cubic interpolation, harmonic mean): a bar held still stays still.
 */
const findSlopes = (seconds: number[], values: number[]): number[] =>
  values.map((value, index) => {
    if (index === 0 || index === values.length - 1) return 0;
    const before = (value - values[index - 1]) / (seconds[index] - seconds[index - 1]);
    const after = (values[index + 1] - value) / (seconds[index + 1] - seconds[index]);
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });

export const buildTimeline = ({ keyPositions }: Pick<Movement, 'keyPositions'>): Timeline => {
  const seconds = keyPositions.map((position) => position.seconds);
  const toTrack = (read: (body: BodyPosition) => number | undefined): Track => {
    const values = keyPositions.map(({ body }) => read(body) ?? 0);
    return { values, slopes: findSlopes(seconds, values) };
  };
  return {
    durationSeconds: seconds[seconds.length - 1],
    endsWhereItStarts: keyPositions[0].body === keyPositions[keyPositions.length - 1].body,
    seconds,
    tracks: {
      hipX: toTrack((body) => body.hip.x),
      hipY: toTrack((body) => body.hip.y),
      barX: toTrack((body) => body.bar.x),
      barY: toTrack((body) => body.bar.y),
      torsoDegrees: toTrack((body) => body.torsoDegrees),
      upperArmDegrees: toTrack((body) => body.upperArmDegrees),
      elbowBend: toTrack((body) => body.elbowBend),
      heelLiftDegrees: toTrack((body) => body.heelLiftDegrees),
      frontFootX: toTrack((body) => body.frontFootX),
      backFootX: toTrack((body) => body.backFootX),
      backHeelLiftDegrees: toTrack((body) => body.backHeelLiftDegrees),
      feetOffFloor: toTrack((body) => body.feetOffFloor),
    },
  };
};

const toRadians = (degrees: number) => {
  'worklet';
  return (degrees * Math.PI) / 180;
};

const placeLeg = (hip: Point, footX: number, heelLiftDegrees: number, offFloor: number): Leg => {
  'worklet';
  const sin = Math.sin(toRadians(heelLiftDegrees));
  const cos = Math.cos(toRadians(heelLiftDegrees));
  const turnAroundToe = (x: number, y: number): Point => ({
    x: footX + TOE.x + x * cos + y * sin,
    y: TOE.y + offFloor - x * sin + y * cos,
  });
  const ankle = turnAroundToe(TOE_TO_ANKLE.x, TOE_TO_ANKLE.y);
  const x = ankle.x - hip.x;
  const y = ankle.y - hip.y;
  const reach = Math.hypot(x, y);
  const kneeForward = Math.sqrt(Math.max(0, LIMBS.thigh ** 2 - reach ** 2 / 4));
  return {
    heel: turnAroundToe(-TOE_TO_HEEL, 0),
    toe: turnAroundToe(0, 0),
    ankle,
    knee: {
      x: (hip.x + ankle.x) / 2 - (y / reach) * kneeForward,
      y: (hip.y + ankle.y) / 2 + (x / reach) * kneeForward,
    },
  };
};

const findStepHeight = (stepped: number) => {
  'worklet';
  return STEP_HEIGHT * Math.max(0, stepped * (1 - stepped));
};

/** Where every joint is at a moment of the lift. */
export const findPose = ({ seconds, tracks }: Timeline, moment: number): Pose => {
  'worklet';
  let from = 0;
  while (from < seconds.length - 2 && moment > seconds[from + 1]) from += 1;
  const gap = seconds[from + 1] - seconds[from];
  const s = Math.min(1, Math.max(0, (moment - seconds[from]) / gap));
  const s2 = s * s;
  const s3 = s2 * s;
  const read = ({ values, slopes }: Track) =>
    (2 * s3 - 3 * s2 + 1) * values[from] +
    (s3 - 2 * s2 + s) * gap * slopes[from] +
    (3 * s2 - 2 * s3) * values[from + 1] +
    (s3 - s2) * gap * slopes[from + 1];

  const hip = { x: read(tracks.hipX), y: read(tracks.hipY) };
  const bar = { x: read(tracks.barX), y: read(tracks.barY) };
  const torsoDegrees = read(tracks.torsoDegrees);
  const torso = toRadians(torsoDegrees);
  const shoulder = {
    x: hip.x + LIMBS.torso * Math.sin(torso),
    y: hip.y + LIMBS.torso * Math.cos(torso),
  };
  const neck = torsoDegrees < LYING_DOWN_DEGREES ? torso : torso * 0.6;

  const upperArm = toRadians(read(tracks.upperArmDegrees));
  const bend = read(tracks.elbowBend);
  const straight = { x: (shoulder.x + bar.x) / 2, y: (shoulder.y + bar.y) / 2 };
  const bent = {
    x: shoulder.x + LIMBS.upperArm * Math.sin(upperArm),
    y: shoulder.y - LIMBS.upperArm * Math.cos(upperArm),
  };

  const heelLift = read(tracks.heelLiftDegrees);
  const frontFootX = read(tracks.frontFootX);
  const backFootX = read(tracks.backFootX);
  const offFloor = read(tracks.feetOffFloor);
  return {
    hip,
    shoulder,
    bar,
    elbow: {
      x: straight.x + (bent.x - straight.x) * bend,
      y: straight.y + (bent.y - straight.y) * bend,
    },
    head: {
      x: shoulder.x + NECK_AND_HEAD * Math.sin(neck) + FACE_FORWARD,
      y: shoulder.y + NECK_AND_HEAD * Math.cos(neck),
    },
    frontLeg: placeLeg(
      hip,
      frontFootX,
      heelLift,
      offFloor + findStepHeight(frontFootX / FULL_SPLIT.front),
    ),
    backLeg: placeLeg(
      hip,
      backFootX,
      heelLift + read(tracks.backHeelLiftDegrees),
      offFloor + findStepHeight(backFootX / FULL_SPLIT.back),
    ),
  };
};
