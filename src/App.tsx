import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { SQLiteProvider } from 'expo-sqlite';
import { DATABASE_FILE, prepareDatabase } from '@/db/database';
import { LiftsScreen } from '@/screens/Lifts/LiftsScreen';
import { colors, FONT_FILES } from '@/theme';

const RootStack = createNativeStackNavigator({
  screenOptions: {
    contentStyle: { backgroundColor: colors.paper },
  },
  screens: {
    Lifts: LiftsScreen,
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
// opens with the system font. Then the database opens and migrates before the first
// screen renders, so every screen can read from it straight away.
export const App = () => {
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  if (!fontsLoaded && !fontError) return null;

  return (
    <SQLiteProvider databaseName={DATABASE_FILE} onInit={prepareDatabase}>
      <Navigation />
    </SQLiteProvider>
  );
};
