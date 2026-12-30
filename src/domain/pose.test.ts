import { LIFTS } from './lifts';
import { MOVEMENTS, type Point } from './movements';
import { buildTimeline, findPose, LIMBS } from './pose';

const measure = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const samplePoses = (key: keyof typeof MOVEMENTS) => {
  const timeline = buildTimeline(MOVEMENTS[key]);
  const count = Math.ceil(timeline.durationSeconds / 0.02);
  return Array.from({ length: count + 1 }, (_, index) => findPose(timeline, index * 0.02));
};

describe.each(LIFTS.map(({ key }) => key))('%s', (key) => {
  const movement = MOVEMENTS[key];
  const poses = samplePoses(key);

  it('has key positions in order, and a still inside the lift', () => {
    const seconds = movement.keyPositions.map((position) => position.seconds);
    expect(seconds[0]).toBe(0);
    expect(seconds).toEqual([...new Set(seconds)].sort((a, b) => a - b));
    expect(movement.stillAtSeconds).toBeLessThan(seconds[seconds.length - 1]);
  });

  it('keeps the legs as long as they are', () => {
    for (const { hip, frontLeg, backLeg } of poses)
      for (const { ankle, knee } of [frontLeg, backLeg]) {
        expect(measure(hip, knee)).toBeCloseTo(LIMBS.thigh, 2);
        expect(measure(knee, ankle)).toBeCloseTo(LIMBS.shin, 2);
      }
  });

  it('never reaches further than the arm', () => {
    const furthest = Math.max(...poses.map(({ shoulder, bar }) => measure(shoulder, bar)));
    expect(furthest).toBeLessThan(LIMBS.arm * 1.05);
  });

  it('keeps the plates and the feet above the floor', () => {
    for (const { bar, frontLeg, backLeg } of poses) {
      expect(bar.y).toBeGreaterThan(0.2249);
      for (const { toe, heel } of [frontLeg, backLeg])
        expect(Math.min(toe.y, heel.y)).toBeGreaterThanOrEqual(0.03);
    }
  });
});

describe('the catch', () => {
  const findCatch = (key: keyof typeof MOVEMENTS) =>
    findPose(buildTimeline(MOVEMENTS[key]), MOVEMENTS[key].stillAtSeconds);

  it.each(['clean', 'snatch'] as const)('%s: hips below the knees', (key) => {
    const { hip, frontLeg } = findCatch(key);
    expect(hip.y).toBeLessThan(frontLeg.knee.y);
  });

  it.each(['powerClean', 'powerSnatch'] as const)('%s: hips above the knees', (key) => {
    const { hip, frontLeg } = findCatch(key);
    expect(hip.y).toBeGreaterThan(frontLeg.knee.y);
  });
});

describe('buildTimeline', () => {
  it('knows which lifts bring the bar back to where it started', () => {
    expect(buildTimeline(MOVEMENTS.backSquat).endsWhereItStarts).toBe(true);
    expect(buildTimeline(MOVEMENTS.clean).endsWhereItStarts).toBe(false);
  });
});
