import { type ColorValue, DynamicColorIOS } from 'react-native';

/** A colour for the light and the dark theme: iOS shows the right one and swaps it by itself. */
export const lightDarkColor = (light: string, dark: string): ColorValue =>
  DynamicColorIOS({ light, dark });
