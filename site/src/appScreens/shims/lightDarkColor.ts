import type { ColorValue } from 'react-native';

// src/lightDarkColor on the website: the browser picks the colour from the page's
// `color-scheme`. react-native-web 0.21 drops `light-dark()` as a colour it doesn't know, but
// lets `var()` through: the variable is never set, so its fallback is always the one used.
export const lightDarkColor = (light: string, dark: string): ColorValue =>
  `var(--never-set, light-dark(${light}, ${dark}))`;
