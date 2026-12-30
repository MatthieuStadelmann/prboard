import type { ColorValue } from 'react-native';

/** What `lightDarkColor` really returns on iOS: React Native hides it behind `ColorValue`. */
export type LightDarkPair = { dynamic: { light: string; dark: string } };

/** A colour for the light and the dark theme. Android and the website only have the light one. */
export const lightDarkColor = (light: string, _dark: string): ColorValue => light;
