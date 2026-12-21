import {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  ReduceMotion,
} from 'react-native-reanimated';
import { motion } from '@/theme';

const easeOut = Easing.bezier(...motion.easeOut);

/** The cards under a hidden or returning lift closing or opening the gap. */
export const liftsMove = LinearTransition.duration(motion.moveMs).easing(
  Easing.bezier(...motion.easeInOut),
);

/**
 * A lift back on the list (Undo), "+ Add lift" showing up, the Undo bar with Reduce
 * Motion. A fade explains the change, so it stays with Reduce Motion.
 */
export const fadeIn = FadeIn.duration(motion.enterMs)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.Never);

/** A hidden lift leaving the list (under the cards moving up), the Undo bar going. */
export const fadeOut = FadeOut.duration(motion.exitMs)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.Never);

/** The Undo bar rising into place. */
export const riseIn = FadeInDown.duration(motion.enterMs).easing(easeOut);
