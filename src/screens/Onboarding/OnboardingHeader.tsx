import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '@/components/BackButton';
import { colors, layout, textStyles } from '@/theme';

const STEP_COUNT = 2;

/** Back button, a two-part progress bar and "1 of 2", as on the canvas. */
export const OnboardingHeader = ({ step, label }: { step: 1 | 2; label: string }) => (
  <View style={styles.header}>
    <BackButton />
    <View style={styles.progress}>
      {Array.from({ length: STEP_COUNT }, (_, index) => (
        <View key={index} style={[styles.segment, index < step && styles.segmentDone]} />
      ))}
    </View>
    <Text style={textStyles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 16,
    paddingHorizontal: layout.screenPadding,
    minHeight: 68,
  },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.inactive },
  segmentDone: { backgroundColor: colors.ink },
});
