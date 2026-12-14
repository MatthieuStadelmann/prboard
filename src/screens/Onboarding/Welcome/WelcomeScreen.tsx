import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/strings';
import { colors, layout, MAX_DISPLAY_FONT_SCALE, space, textStyles } from '@/theme';
import { useFinishOnboarding } from './hooks/useFinishOnboarding';

const copy = strings.onboarding.welcome;

// Artboard "D · What happens next" on the Welcome canvas (see CLAUDE.md). The text sits
// at the bottom, by the button: the empty wall above is on purpose. The wordmark SVG
// isn't in the repo yet, so the name is set in General Sans. Just the name and one line
// (decided 2026-12-14): the Lifts list's "Set 1RM" rows say what to do next.
export const WelcomeScreen = () => {
  const { finish, isSaving } = useFinishOnboarding();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text
          style={styles.name}
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_DISPLAY_FONT_SCALE}
          testID="welcome-title"
        >
          {copy.title}
        </Text>
        <Text style={styles.tagline}>{copy.tagline}</Text>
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
    gap: space.l,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: space.xxxxl,
  },
  name: textStyles.brandName,
  tagline: textStyles.tagline,
  footer: { gap: space.l, paddingHorizontal: layout.screenPadding, paddingBottom: space.xl },
  footnote: { textAlign: 'center' },
});
