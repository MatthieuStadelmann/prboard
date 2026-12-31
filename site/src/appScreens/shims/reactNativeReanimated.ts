// react-native-reanimated on the website: the screens are still pictures, so an animated
// view is a plain view and nothing moves. Its native module can't load in Node at build time.
import { type ComponentType, createElement, Fragment } from 'react';
import { View } from 'react-native';

type AnimatedProps = { animatedProps?: object };

const Animated = {
  View,
  createAnimatedComponent:
    <Props extends object>(Component: ComponentType<Props>) =>
    ({ animatedProps, ...props }: Props & AnimatedProps) =>
      createElement(Component, { ...props, ...animatedProps } as unknown as Props),
};
export default Animated;

export const cubicBezier = (x1: number, y1: number, x2: number, y2: number) =>
  `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
export const useSharedValue = <T>(value: T) => ({ get: () => value, set: () => {} });
export const useDerivedValue = <T>(read: () => T) => ({ get: read });
export const useAnimatedProps = <T extends object>(read: () => T) => read();
export const useFrameCallback = () => ({ setActive: () => {} });
export const useReducedMotion = () => false;

export const LayoutAnimationConfig = Fragment;
export const Easing = { bezier: cubicBezier };
export const ReduceMotion = { System: 'system', Always: 'always', Never: 'never' };

const stillAnimation = {
  duration: () => stillAnimation,
  easing: () => stillAnimation,
  reduceMotion: () => stillAnimation,
};
export const FadeIn = stillAnimation;
export const FadeInDown = stillAnimation;
export const FadeOut = stillAnimation;
export const LinearTransition = stillAnimation;
