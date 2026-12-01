import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DATABASE_FILE, prepareDatabase } from '@/db/database';
import { OnboardingStatusProvider, useIsNotOnboarded, useIsOnboarded } from '@/onboardingStatus';
import { EditLiftsScreen } from '@/screens/EditLifts/EditLiftsScreen';
import { LiftDetailScreen } from '@/screens/LiftDetail/LiftDetailScreen';
import { LiftsScreen } from '@/screens/Lifts/LiftsScreen';
import { OneRepMaxesScreen } from '@/screens/Onboarding/OneRepMaxes/OneRepMaxesScreen';
import { PickLiftsScreen } from '@/screens/Onboarding/PickLifts/PickLiftsScreen';
import { SetOneRepMaxScreen } from '@/screens/SetOneRepMax/SetOneRepMaxScreen';
import { WelcomeScreen } from '@/screens/Onboarding/Welcome/WelcomeScreen';
import { colors, FONT_FILES } from '@/theme';

// Two groups, one shown at a time: onboarding until "Start using PR Board", then the
// app. When the status flips, React Navigation drops the onboarding screens, so the
// back gesture can't return to them.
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
        PickLifts: PickLiftsScreen,
        OneRepMaxes: OneRepMaxesScreen,
      },
    },
    App: {
      if: useIsOnboarded,
      screens: {
        Lifts: LiftsScreen,
        EditLifts: EditLiftsScreen,
        LiftDetail: LiftDetailScreen,
        SetOneRepMax: {
          screen: SetOneRepMaxScreen,
          // A native bottom sheet sized to its content, with a scrim: tapping outside
          // or swiping down closes it (no Cancel button).
          options: {
            presentation: 'formSheet',
            sheetAllowedDetents: 'fitToContents',
            sheetGrabberVisible: true,
            sheetCornerRadius: 24,
          },
        },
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

// The fonts load from the app's own files (a few milliseconds) before anything is
// drawn, so text never flashes in the system font first. If they fail, the app still
// opens with the system font. Then the database opens and migrates, and the onboarding
// status is read, before the first screen renders.
export const App = () => {
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName={DATABASE_FILE} onInit={prepareDatabase}>
        <OnboardingStatusProvider>
          <Navigation />
        </OnboardingStatusProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
};
