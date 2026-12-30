import { useMemo } from 'react';
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useDerivedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Movement, Point, Station } from '@/domain/movements';
import { buildTimeline, findPose, type Pose, type Timeline } from '@/domain/pose';
import { colors } from '@/theme';
import { plateFill } from '../plateLook';
import { StationDrawing } from './StationDrawing';
import { toPath } from './toPath';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

const PLATE_COLOR = plateFill(20);
const FRAME = { left: -0.74, width: 1.48, belowFloor: 0.04 };
const FADE_SECONDS = 0.2;
const DEPTH_FADE_SECONDS = 0.3;
const DEPTH_SHOWN_AROUND_STILL_SECONDS = 0.4;
const BELT_TO_PLATE = { x: 0.13, y: -0.34 };

const findBeltPlate = ({ hip }: Pose): Point => {
  'worklet';
  return { x: hip.x + BELT_TO_PLATE.x, y: hip.y + BELT_TO_PLATE.y };
};

const STATION_TOPS: Record<Station, number> = { rack: 1.6, bench: 1.22, pullUpBar: 2.06 };
const PLATE_EDGE = 0.24;
const HEAD_EDGE = 0.12;

/** The highest the lift gets, so a bench press fills its card as much as a jerk does. */
const findTop = ({ keyPositions, station }: Movement, timeline: Timeline) =>
  Math.max(
    station ? STATION_TOPS[station] : 0,
    ...keyPositions.map(({ seconds }) => {
      const { bar, head } = findPose(timeline, seconds);
      return Math.max(head.y + HEAD_EDGE, station === 'pullUpBar' ? 0 : bar.y + PLATE_EDGE);
    }),
  );

const Limb = ({
  pose,
  width,
  color = colors.ink,
  joints,
}: {
  pose: SharedValue<Pose>;
  width: number;
  color?: typeof colors.ink;
  /** A worklet: which joints the line runs through. */
  joints: (pose: Pose) => Point[];
}) => {
  const animatedProps = useAnimatedProps(() => ({ d: toPath(joints(pose.get())) }));
  return (
    <AnimatedPath
      animatedProps={animatedProps}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

const Disc = ({
  pose,
  radius,
  center,
  fill,
  fillOpacity,
  stroke,
  strokeWidth,
}: {
  pose: SharedValue<Pose>;
  radius: number;
  /** A worklet: where the disc sits. */
  center: (pose: Pose) => Point;
  fill: typeof colors.ink;
  fillOpacity?: number;
  stroke?: typeof colors.ink;
  strokeWidth?: number;
}) => {
  const animatedProps = useAnimatedProps(() => {
    const { x, y } = center(pose.get());
    return { cx: x, cy: -y };
  });
  return (
    <AnimatedCircle
      animatedProps={animatedProps}
      r={radius}
      fill={fill}
      fillOpacity={fillOpacity}
      stroke={stroke}
      strokeWidth={strokeWidth}
    />
  );
};

const Plate = ({
  pose,
  center,
  size = 1,
}: {
  pose: SharedValue<Pose>;
  center: (pose: Pose) => Point;
  size?: number;
}) => (
  <Disc
    pose={pose}
    center={center}
    radius={0.2 * size}
    fill={PLATE_COLOR}
    fillOpacity={0.16}
    stroke={PLATE_COLOR}
    strokeWidth={0.05 * size}
  />
);

const Leg = ({ pose, side }: { pose: SharedValue<Pose>; side: 'frontLeg' | 'backLeg' }) => (
  <>
    <Limb
      pose={pose}
      width={0.07}
      joints={(p) => {
        'worklet';
        return [p[side].heel, p[side].toe];
      }}
    />
    <Limb
      pose={pose}
      width={0.1}
      joints={(p) => {
        'worklet';
        return [p[side].ankle, p[side].knee, p.hip];
      }}
    />
  </>
);

const findArm = (pose: Pose) => {
  'worklet';
  return [pose.shoulder, pose.elbow, pose.bar];
};
const findTorso = (pose: Pose) => {
  'worklet';
  return [pose.hip, pose.shoulder];
};
const findBar = (pose: Pose) => {
  'worklet';
  return pose.bar;
};
const findHead = (pose: Pose) => {
  'worklet';
  return pose.head;
};
const findHip = (pose: Pose) => {
  'worklet';
  return pose.hip;
};
const findBeltChain = (pose: Pose) => {
  'worklet';
  return [pose.hip, findBeltPlate(pose)];
};

/**
 * A lifter seen from the side, on a grey card. Decoration for VoiceOver: whoever shows it
 * names the lift.
 *
 * @param seconds - The moment of the lift shown.
 * @param isMoving - A lift that ends elsewhere than it starts fades where the loop restarts.
 */
export const LiftFigure = ({
  movement,
  seconds,
  isMoving,
  height,
}: {
  movement: Movement;
  seconds: SharedValue<number>;
  isMoving: boolean;
  height: number;
}) => {
  const { stillAtSeconds, station, showsCatchDepth } = movement;
  const { timeline, top, kneeInCatch } = useMemo(() => {
    const built = buildTimeline(movement);
    return {
      timeline: built,
      top: findTop(movement, built),
      kneeInCatch: findPose(built, stillAtSeconds).frontLeg.knee.y,
    };
  }, [movement, stillAtSeconds]);
  const { durationSeconds, endsWhereItStarts } = timeline;

  const pose = useDerivedValue(() => findPose(timeline, seconds.get()));
  const fadeProps = useAnimatedProps(() => {
    if (!isMoving || endsWhereItStarts) return { opacity: 1 };
    const fromEdge = Math.min(seconds.get(), durationSeconds - seconds.get());
    return { opacity: Math.min(1, Math.max(0, fromEdge / FADE_SECONDS)) };
  });
  const depthProps = useAnimatedProps(() => {
    const fromStill = Math.abs(seconds.get() - stillAtSeconds);
    const past = (fromStill - DEPTH_SHOWN_AROUND_STILL_SECONDS) / DEPTH_FADE_SECONDS;
    return { opacity: Math.min(1, Math.max(0, 1 - past)) };
  });

  const isPullUp = station === 'pullUpBar';
  return (
    <Svg
      height={height}
      width="100%"
      viewBox={`${FRAME.left} ${-top} ${FRAME.width} ${top + FRAME.belowFloor}`}
    >
      <Path d="M-.7 0H.7" stroke={colors.inactive} strokeWidth={0.012} />
      {station && <StationDrawing station={station} />}
      <AnimatedG animatedProps={fadeProps}>
        {!isPullUp && <Plate pose={pose} center={findBar} />}
        {showsCatchDepth && (
          <AnimatedG animatedProps={depthProps}>
            <Path
              d={`M-.6 ${-kneeInCatch}H.6`}
              stroke={colors.muted}
              strokeWidth={0.012}
              strokeDasharray={[0.035, 0.03]}
            />
          </AnimatedG>
        )}
        <Leg pose={pose} side="backLeg" />
        <Leg pose={pose} side="frontLeg" />
        <Limb pose={pose} width={0.13} joints={findTorso} />
        <Disc pose={pose} center={findHead} radius={0.105} fill={colors.ink} />
        <Limb pose={pose} width={0.115} color={colors.card} joints={findArm} />
        <Limb pose={pose} width={0.075} joints={findArm} />
        {isPullUp && (
          <>
            <Limb pose={pose} width={0.02} color={PLATE_COLOR} joints={findBeltChain} />
            <Disc pose={pose} center={findBeltPlate} radius={0.12} fill={colors.card} />
            <Plate pose={pose} center={findBeltPlate} size={0.6} />
          </>
        )}
        <Disc
          pose={pose}
          center={findBar}
          radius={0.045}
          fill={isPullUp ? colors.inactive : PLATE_COLOR}
          stroke={colors.card}
          strokeWidth={0.018}
        />
        {showsCatchDepth && (
          <AnimatedG animatedProps={depthProps}>
            <Disc pose={pose} center={findHip} radius={0.034} fill={colors.card} />
          </AnimatedG>
        )}
      </AnimatedG>
    </Svg>
  );
};
