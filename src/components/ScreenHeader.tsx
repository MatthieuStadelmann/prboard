import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { layout, space, textStyles } from '@/theme';
import { BackButton } from './BackButton';

/**
 * The top of a pushed screen: back button, a mono eyebrow over the lift's name, and an
 * optional control on the right (Log session's day). History and Log session.
 */
export const ScreenHeader = ({
  eyebrow,
  title,
  trailing,
  onBack,
}: {
  eyebrow: string;
  title: string;
  trailing?: ReactNode;
  onBack: () => void;
}) => (
  <View style={styles.header}>
    <BackButton onPress={onBack} />
    <View style={styles.titleColumn}>
      <Text style={textStyles.label}>{eyebrow}</Text>
      <Text style={textStyles.headerTitle} numberOfLines={2} accessibilityRole="header">
        {title}
      </Text>
    </View>
    {trailing}
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerMinHeight,
  },
  titleColumn: { flex: 1, gap: space.xxs },
});
