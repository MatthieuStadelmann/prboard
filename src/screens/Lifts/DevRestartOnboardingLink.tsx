import { Pressable, StyleSheet, Text } from 'react-native';
import { strings } from '@/strings';
import { layout, textStyles } from '@/theme';
import { useRestartOnboarding } from './hooks/useRestartOnboarding';

/** Local dev only (rendered under `__DEV__`): erases everything and reopens onboarding. */
export const DevRestartOnboardingLink = () => {
  const { confirmRestart } = useRestartOnboarding();
  return (
    <Pressable
      onPress={confirmRestart}
      style={styles.tapArea}
      accessibilityRole="button"
      testID="dev-restart-onboarding"
    >
      <Text style={styles.link}>{strings.lifts.list.devRestartOnboarding.link}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tapArea: { minHeight: layout.tapTarget, justifyContent: 'center', alignSelf: 'center' },
  link: { ...textStyles.label, textDecorationLine: 'underline' },
});
