import { memo, useMemo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Movement } from '@/domain/movements';
import { buildTimeline, findPose, type Pose } from '@/domain/pose';
import { colors } from '@/theme';
import { type DiscProps, LifterDrawing, type LimbProps } from './LifterDrawing';
import { StationDrawing } from './StationDrawing';
import { toPath } from './toPath';

const LIMB_EDGE = 0.07;
const HEAD_EDGE = 0.11;
const PLATE_EDGE = 0.23;
const SMALLEST_FRAME = 1.45;

const StillLimb = ({ pose, width, color = colors.ink, joints }: LimbProps<Pose>) => (
  <Path
    d={toPath(joints(pose))}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const StillDisc = ({ pose, center, radius, ...look }: DiscProps<Pose>) => {
  const { x, y } = center(pose);
  return <Circle cx={x} cy={-y} r={radius} {...look} />;
};

/** A square around the lifter, standing on its bottom edge. */
const frameLifter = ({ bar, head, hip, elbow, frontLeg, backLeg }: Pose, isPullUp: boolean) => {
  const barEdge = isPullUp ? LIMB_EDGE : PLATE_EDGE;
  const joints = [hip, elbow, frontLeg.knee, frontLeg.toe, backLeg.heel, backLeg.toe];
  const left = Math.min(bar.x - barEdge, head.x - HEAD_EDGE, ...joints.map((j) => j.x - LIMB_EDGE));
  const right = Math.max(
    bar.x + barEdge,
    head.x + HEAD_EDGE,
    ...joints.map((j) => j.x + LIMB_EDGE),
  );
  const top = Math.max(bar.y + barEdge, head.y + HEAD_EDGE);
  const bottom = Math.min(...joints.map((j) => j.y - LIMB_EDGE));
  const side = Math.max(SMALLEST_FRAME, right - left, top - bottom);
  return `${(left + right - side) / 2} ${-bottom - side} ${side} ${side}`;
};

/** The lift at its clearest moment, small and still. No rack: it can't be read at this size. */
export const LiftStill = memo(({ movement, size }: { movement: Movement; size: number }) => {
  const isPullUp = movement.station === 'pullUpBar';
  const { pose, viewBox } = useMemo(() => {
    const found = findPose(buildTimeline(movement), movement.stillAtSeconds);
    return { pose: found, viewBox: frameLifter(found, isPullUp) };
  }, [movement, isPullUp]);
  return (
    <Svg width={size} height={size} viewBox={viewBox}>
      {movement.station && movement.station !== 'rack' && (
        <StationDrawing station={movement.station} />
      )}
      <LifterDrawing pose={pose} Limb={StillLimb} Disc={StillDisc} isPullUp={isPullUp} />
    </Svg>
  );
});

LiftStill.displayName = 'LiftStill';
