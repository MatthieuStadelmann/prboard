import type { ColorValue } from 'react-native';

/** A colour for the light and the dark theme. Android and the website only have the light one. */
export const lightDarkColor = (light: string, _dark: string): ColorValue => light;
