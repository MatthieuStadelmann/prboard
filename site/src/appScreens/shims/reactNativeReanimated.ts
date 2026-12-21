// react-native-reanimated on the website: the screens are still pictures, so an animated
// view is a plain view and nothing moves. Its native module can't load in Node at build time.
import { View } from 'react-native';

const Animated = { View };
export default Animated;

export const cubicBezier = (x1: number, y1: number, x2: number, y2: number) =>
  `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
export const useReducedMotion = () => false;
