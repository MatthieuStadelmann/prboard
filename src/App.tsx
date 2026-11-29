import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LiftsScreen } from '@/screens/Lifts/LiftsScreen';
import { colors } from '@/theme';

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

export const App = () => <Navigation />;
