import type { Point } from '@/domain/movements';

/** A line through points, as an SVG path. SVG counts y downwards. */
export const toPath = (points: Point[]) => {
  'worklet';
  return points
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(4)} ${(-y).toFixed(4)}`)
    .join('');
};
