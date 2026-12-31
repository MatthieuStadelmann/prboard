import { useMemo } from 'react';
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useDerivedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Movement, Station } from '@/domain/movements';
import { buildTimeline, findPose, type Pose, type Timeline } from '@/domain/pose';
import { colors } from '@/theme';
import { type DiscProps, LifterDrawing, type LimbProps } from './LifterDrawing';
import { StationDrawing } from './StationDrawing';
import { toPath } from './toPath';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

const FRAME = { left: -0.74, width: 1.48, belowFloor: 0.04 };
const FADE_SECONDS = 0.2;
const DEPTH_FADE_SECONDS = 0.3;
const DEPTH_SHOWN_AROUND_STILL_SECONDS = 0.4;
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

const MovingLimb = ({ pose, width, color = colors.ink, joints }: LimbProps<SharedValue<Pose>>) => {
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

const MovingDisc = ({ pose, center, radius, ...look }: DiscProps<SharedValue<Pose>>) => {
  const animatedProps = useAnimatedProps(() => {
    const { x, y } = center(pose.get());
    return { cx: x, cy: -y };
  });
  return <AnimatedCircle animatedProps={animatedProps} r={radius} {...look} />;
};

const findHip = ({ hip }: Pose) => {
  'worklet';
  return hip;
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

  return (
    <Svg
      height={height}
      width="100%"
      viewBox={`${FRAME.left} ${-top} ${FRAME.width} ${top + FRAME.belowFloor}`}
    >
      <Path d="M-.7 0H.7" stroke={colors.inactive} strokeWidth={0.012} />
      {station && <StationDrawing station={station} />}
      <AnimatedG animatedProps={fadeProps}>
        <LifterDrawing
          pose={pose}
          Limb={MovingLimb}
          Disc={MovingDisc}
          isPullUp={station === 'pullUpBar'}
          behindLifter={
            showsCatchDepth && (
              <AnimatedG animatedProps={depthProps}>
                <Path
                  d={`M-.6 ${-kneeInCatch}H.6`}
                  stroke={colors.muted}
                  strokeWidth={0.012}
                  strokeDasharray={[0.035, 0.03]}
                />
              </AnimatedG>
            )
          }
        />
        {showsCatchDepth && (
          <AnimatedG animatedProps={depthProps}>
            <MovingDisc pose={pose} center={findHip} radius={0.034} fill={colors.card} />
          </AnimatedG>
        )}
      </AnimatedG>
    </Svg>
  );
};
