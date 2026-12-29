import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { space, textStyles } from '@/theme';

/** A setting in a sheet: its name, then the pill that picks it. */
export const SettingRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  label: { ...textStyles.strong, flexShrink: 1 },
});
