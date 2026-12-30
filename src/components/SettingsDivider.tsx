import { StyleSheet, View } from 'react-native';
import { borderWidths, colors } from '@/theme';

export const SettingsDivider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  divider: { height: borderWidths.hairline, backgroundColor: colors.rule },
});
