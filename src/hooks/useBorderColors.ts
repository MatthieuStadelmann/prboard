import { type ColorValue, useColorScheme } from 'react-native';

type LightDarkPair = { dynamic: { light: string; dark: string } };

/**
 * React Native 0.88 draws a `DynamicColorIOS` border in the phone's theme, not the one
 * picked in Settings (facebook/react-native#57836), so borders get one plain colour.
 */
export const useBorderColors = () => {
  const theme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return {
    toBorderColor: (color: ColorValue): ColorValue =>
      typeof color === 'string' ? color : (color as unknown as LightDarkPair).dynamic[theme],
  };
};
