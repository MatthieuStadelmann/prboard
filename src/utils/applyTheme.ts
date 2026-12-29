import { Appearance, Platform } from 'react-native';
import type { Theme } from '@/domain/theme';

/** Only iOS has the dark colours (`lightDarkColor`). */
export const HAS_DARK_THEME = Platform.OS === 'ios';

/** Shows the app in this theme, the system's own parts included (keyboard, alerts, calendar). */
export const applyTheme = (theme: Theme) => {
  if (HAS_DARK_THEME) Appearance.setColorScheme(theme);
};
