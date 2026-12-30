import { createStaticNavigation, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBoldTextSetting } from '@/boldText';
import { type Database, DATABASE_FILE, prepareDatabase } from '@/db/database';
import { OnboardingStatusProvider, useIsNotOnboarded, useIsOnboarded } from '@/onboardingStatus';
import { AddLiftScreen } from '@/screens/AddLift/AddLiftScreen';
import { AmrapOfferScreen } from '@/screens/AmrapOffer/AmrapOfferScreen';
import { AppSettingsScreen } from '@/screens/AppSettings/AppSettingsScreen';
import { DayPickerScreen } from '@/screens/DayPicker/DayPickerScreen';
import { LiftDetailScreen } from '@/screens/LiftDetail/LiftDetailScreen';
import { LiftSettingsScreen } from '@/screens/LiftSettings/LiftSettingsScreen';
import { LogSessionScreen } from '@/screens/LogSession/LogSessionScreen';
import { LiftsScreen } from '@/screens/Lifts/LiftsScreen';
import { PrOfferScreen } from '@/screens/PrOffer/PrOfferScreen';
import { SetOneRepMaxScreen } from '@/screens/SetOneRepMax/SetOneRepMaxScreen';
import { WelcomeScreen } from '@/screens/Onboarding/Welcome/WelcomeScreen';
import { addMissingLifts } from '@/services/liftService';
import { readTheme } from '@/services/themeService';
import { buildFontFiles } from '@/fontFiles';
import { colors } from '@/theme';
import { applyTheme, HAS_DARK_THEME } from '@/utils/applyTheme';

// Two groups, one shown at a time: onboarding until "Get started", then the
// app. When the status flips, React Navigation drops the onboarding screens, so the
// back gesture can't return to them.
// A native bottom sheet sized to its content, with a scrim: tapping outside or swiping
// down closes it (no Cancel button).
const BOTTOM_SHEET = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: true,
  sheetCornerRadius: 24,
  // The sheet's colour down to the bottom edge, so no other colour shows as a band under the content,
  // by the home indicator.
  contentStyle: { backgroundColor: colors.sheet },
} as const;

const RootStack = createNativeStackNavigator({
  screenOptions: ({ theme }) => ({
    headerShown: false,
    contentStyle: { backgroundColor: colors.paper },
    // react-native-screens 4 takes the phone's theme for the clock, not the one picked in Settings.
    statusBarStyle: theme.dark ? 'light' : 'dark',
  }),
  groups: {
    Onboarding: {
      if: useIsNotOnboarded,
      screens: {
        Welcome: WelcomeScreen,
      },
    },
    App: {
      if: useIsOnboarded,
      screens: {
        Lifts: LiftsScreen,
        LiftDetail: LiftDetailScreen,
        LogSession: LogSessionScreen,
        SetOneRepMax: { screen: SetOneRepMaxScreen, options: BOTTOM_SHEET },
        PrOffer: { screen: PrOfferScreen, options: BOTTOM_SHEET },
        AmrapOffer: { screen: AmrapOfferScreen, options: BOTTOM_SHEET },
        DayPicker: { screen: DayPickerScreen, options: BOTTOM_SHEET },
        AddLift: { screen: AddLiftScreen, options: BOTTOM_SHEET },
        AppSettings: { screen: AppSettingsScreen, options: BOTTOM_SHEET },
        LiftSettings: { screen: LiftSettingsScreen, options: BOTTOM_SHEET },
      },
    },
  },
});
type RootStackType = typeof RootStack;

declare module '@react-navigation/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface RootNavigator extends RootStackType {}
}

const Navigation = createStaticNavigation(RootStack);

const NAVIGATION_THEME = {
  ...DefaultTheme,
  // React Navigation 7 types it as a string, but only passes it to a view's style.
  colors: { ...DefaultTheme.colors, background: colors.paper as string },
};

const prepareFirstScreen = async (db: Database) => {
  await prepareDatabase(db);
  applyTheme(await readTheme(db));
  await addMissingLifts(db);
};

// Bold Text is read first, because it decides which font files load (theme.ts). The
// fonts load from the app's own files (a few milliseconds) before anything is drawn, so
// text never flashes in the system font first. If they fail, the app still opens with
// the system font. Then the database opens and migrates, the theme
// is applied, the lifts an update brought are added, and the onboarding status is read,
// before the first screen renders.
export const App = () => {
  const { isBoldTextEnabled } = useBoldTextSetting();
  if (isBoldTextEnabled === null) return null;
  return <AppWithFonts isBoldTextEnabled={isBoldTextEnabled} />;
};

// useFonts loads its files once, on mount, so it waits for the Bold Text answer.
const AppWithFonts = ({ isBoldTextEnabled }: { isBoldTextEnabled: boolean }) => {
  const [fontsLoaded, fontError] = useFonts(buildFontFiles(isBoldTextEnabled));
  const isDark = useColorScheme() === 'dark' && HAS_DARK_THEME;
  if (!fontsLoaded && !fontError) return null;

  return (
    // Gesture handler's root: swiping a row (hide a lift, delete a session) needs it above every screen.
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <SQLiteProvider databaseName={DATABASE_FILE} onInit={prepareFirstScreen}>
          <OnboardingStatusProvider>
            <Navigation theme={{ ...NAVIGATION_THEME, dark: isDark }} />
          </OnboardingStatusProvider>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });
