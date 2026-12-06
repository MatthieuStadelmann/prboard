import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/strings';
import { colors, fonts, layout, MAX_DISPLAY_FONT_SCALE, textStyles } from '@/theme';
import { useFinishOnboarding } from './hooks/useFinishOnboarding';

const copy = strings.onboarding.welcome;

// Artboard "D · What happens next" on the Welcome canvas (see CLAUDE.md). The text sits
// at the bottom, by the button: the empty wall above is on purpose. The wordmark SVG
// isn't in the repo yet, so the name is set in General Sans.
export const WelcomeScreen = () => {
  const { finish, isSaving } = useFinishOnboarding();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text
          style={styles.name}
          maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
          testID="welcome-title"
        >
          {copy.title}
        </Text>
        <Text style={styles.tagline}>{copy.tagline}</Text>
        <Text style={styles.nextSteps}>{copy.nextSteps}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={[textStyles.footnote, styles.footnote]}>{copy.footnote}</Text>
        <PrimaryButton
          label={copy.cta}
          testID="welcome-start"
          disabled={isSaving}
          onPress={finish}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 14,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 48,
  },
  name: { fontFamily: fonts.semibold, fontSize: 56, letterSpacing: -2.5, color: colors.ink },
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  nextSteps: { ...textStyles.body, fontSize: 17, lineHeight: 24, marginTop: 6 },
  footer: { gap: 14, paddingHorizontal: layout.screenPadding, paddingBottom: 20 },
  footnote: { textAlign: 'center' },
});
