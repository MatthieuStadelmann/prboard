// react-native-gesture-handler's swipeable row on the website: the screens are still
// pictures, so it's the row alone. Its native module can't load in Node at build time.
import type { ReactNode } from 'react';
import { View } from 'react-native';

const ReanimatedSwipeable = ({ children }: { children: ReactNode }) => <View>{children}</View>;
export default ReanimatedSwipeable;
