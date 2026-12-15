import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DATABASE_FILE, prepareDatabase } from '@/db/database';
import { OnboardingStatusProvider, useIsNotOnboarded, useIsOnboarded } from '@/onboardingStatus';
import { AddLiftScreen } from '@/screens/AddLift/AddLiftScreen';
import { DayPickerScreen } from '@/screens/DayPicker/DayPickerScreen';
import { HistoryScreen } from '@/screens/History/HistoryScreen';
import { LiftDetailScreen } from '@/screens/LiftDetail/LiftDetailScreen';
import { LogSessionScreen } from '@/screens/LogSession/LogSessionScreen';
import { LiftsScreen } from '@/screens/Lifts/LiftsScreen';
import { PrOfferScreen } from '@/screens/PrOffer/PrOfferScreen';
import { SetOneRepMaxScreen } from '@/screens/SetOneRepMax/SetOneRepMaxScreen';
import { WelcomeScreen } from '@/screens/Onboarding/Welcome/WelcomeScreen';
import { buildFontFiles, colors } from '@/theme';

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
  // Paper down to the bottom edge, so no other colour shows as a band under the content,
  // by the home indicator.
  contentStyle: { backgroundColor: colors.paper },
} as const;

const RootStack = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
    contentStyle: { backgroundColor: colors.paper },
  },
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
        History: HistoryScreen,
        LogSession: LogSessionScreen,
        SetOneRepMax: { screen: SetOneRepMaxScreen, options: BOTTOM_SHEET },
        PrOffer: { screen: PrOfferScreen, options: BOTTOM_SHEET },
        DayPicker: { screen: DayPickerScreen, options: BOTTOM_SHEET },
        AddLift: { screen: AddLiftScreen, options: BOTTOM_SHEET },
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

/** iOS Bold Text, read once at launch (always off on Android); `null` until known. */
const useBoldTextSetting = () => {
  const [isBoldTextEnabled, setIsBoldTextEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    AccessibilityInfo.isBoldTextEnabled().then(setIsBoldTextEnabled, () =>
      setIsBoldTextEnabled(false),
    );
  }, []);
  return { isBoldTextEnabled };
};

// Bold Text is read first, because it decides which font files load (theme.ts). The
// fonts load from the app's own files (a few milliseconds) before anything is drawn, so
// text never flashes in the system font first. If they fail, the app still opens with
// the system font. Then the database opens and migrates, and the onboarding status is
// read, before the first screen renders.
export const App = () => {
  const { isBoldTextEnabled } = useBoldTextSetting();
  if (isBoldTextEnabled === null) return null;
  return <AppWithFonts isBoldTextEnabled={isBoldTextEnabled} />;
};

// useFonts loads its files once, on mount, so it waits for the Bold Text answer.
const AppWithFonts = ({ isBoldTextEnabled }: { isBoldTextEnabled: boolean }) => {
  const [fontsLoaded, fontError] = useFonts(buildFontFiles(isBoldTextEnabled));
  if (!fontsLoaded && !fontError) return null;

  return (
    // Gesture handler's root: the Lifts list's swipe to hide needs it above every screen.
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        {/* Dark clock and icons: the app is light everywhere (white screens). */}
        <StatusBar style="dark" />
        <SQLiteProvider databaseName={DATABASE_FILE} onInit={prepareDatabase}>
          <OnboardingStatusProvider>
            <Navigation />
          </OnboardingStatusProvider>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });
