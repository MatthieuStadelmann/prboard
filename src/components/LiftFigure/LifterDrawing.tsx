import type { ComponentType, ReactNode } from 'react';
import type { ColorValue } from 'react-native';
import type { Point } from '@/domain/movements';
import type { Pose } from '@/domain/pose';
import { colors } from '@/theme';
import { plateFill } from '../plateLook';

export type LimbProps<LifterPose> = {
  pose: LifterPose;
  width: number;
  color?: ColorValue;
  /** A worklet: which joints the line runs through. */
  joints: (pose: Pose) => Point[];
};

export type DiscProps<LifterPose> = {
  pose: LifterPose;
  radius: number;
  /** A worklet: where the disc sits. */
  center: (pose: Pose) => Point;
  fill: ColorValue;
  fillOpacity?: number;
  stroke?: ColorValue;
  strokeWidth?: number;
};

const PLATE_COLOR = plateFill(20);
const BELT_TO_PLATE = { x: 0.13, y: -0.34 };

const findBeltPlate = ({ hip }: Pose) => {
  'worklet';
  return { x: hip.x + BELT_TO_PLATE.x, y: hip.y + BELT_TO_PLATE.y };
};
const findBeltChain = (pose: Pose) => {
  'worklet';
  return [pose.hip, findBeltPlate(pose)];
};
const findBackFoot = ({ backLeg }: Pose) => {
  'worklet';
  return [backLeg.heel, backLeg.toe];
};
const findBackLeg = ({ backLeg, hip }: Pose) => {
  'worklet';
  return [backLeg.ankle, backLeg.knee, hip];
};
const findFrontFoot = ({ frontLeg }: Pose) => {
  'worklet';
  return [frontLeg.heel, frontLeg.toe];
};
const findFrontLeg = ({ frontLeg, hip }: Pose) => {
  'worklet';
  return [frontLeg.ankle, frontLeg.knee, hip];
};
const findTorso = ({ hip, shoulder }: Pose) => {
  'worklet';
  return [hip, shoulder];
};
const findArm = ({ shoulder, elbow, bar }: Pose) => {
  'worklet';
  return [shoulder, elbow, bar];
};
const findHead = ({ head }: Pose) => {
  'worklet';
  return head;
};
const findBar = ({ bar }: Pose) => {
  'worklet';
  return bar;
};

/**
 * The lifter and the plate from the side, on a grey card. `Limb` and `Disc` decide whether
 * it moves (`LiftFigure`) or not (`LiftStill`).
 */
export const LifterDrawing = <LifterPose,>({
  pose,
  Limb,
  Disc,
  isPullUp,
  behindLifter,
}: {
  pose: LifterPose;
  Limb: ComponentType<LimbProps<LifterPose>>;
  Disc: ComponentType<DiscProps<LifterPose>>;
  isPullUp: boolean;
  behindLifter?: ReactNode;
}) => {
  const drawPlate = (center: DiscProps<LifterPose>['center'], size: number) => (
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
  return (
    <>
      {!isPullUp && drawPlate(findBar, 1)}
      {behindLifter}
      <Limb pose={pose} width={0.07} joints={findBackFoot} />
      <Limb pose={pose} width={0.1} joints={findBackLeg} />
      <Limb pose={pose} width={0.07} joints={findFrontFoot} />
      <Limb pose={pose} width={0.1} joints={findFrontLeg} />
      <Limb pose={pose} width={0.13} joints={findTorso} />
      <Disc pose={pose} center={findHead} radius={0.105} fill={colors.ink} />
      <Limb pose={pose} width={0.115} color={colors.card} joints={findArm} />
      <Limb pose={pose} width={0.075} joints={findArm} />
      {isPullUp && (
        <>
          <Limb pose={pose} width={0.02} color={PLATE_COLOR} joints={findBeltChain} />
          <Disc pose={pose} center={findBeltPlate} radius={0.12} fill={colors.card} />
          {drawPlate(findBeltPlate, 0.6)}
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
    </>
  );
};
