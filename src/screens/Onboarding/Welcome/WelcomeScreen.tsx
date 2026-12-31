import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { useFinishOnboarding } from './hooks/useFinishOnboarding';
import { fitBrandName } from './utils/fitBrandName';

const copy = strings.onboarding.welcome;

// Artboard "D · What happens next" on the Welcome canvas (see CLAUDE.md), with the name
// at the top, as big as the screen's width allows, and all text on the left margin
// (2026-12-31). Just the name and one line (decided 2026-12-14): the Lifts list's
// "Set 1RM" rows say what to do next.
export const WelcomeScreen = () => {
  const { finish, isSaving } = useFinishOnboarding();
  const { width } = useWindowDimensions();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <Text
          style={[textStyles.brandName, fitBrandName(width)]}
          accessibilityRole="header"
          allowFontScaling={false}
          testID="welcome-title"
        >
          {copy.title}
        </Text>
        <View style={styles.promise}>
          <Text style={textStyles.tagline}>{copy.tagline}</Text>
          <Text style={textStyles.footnote}>{copy.footnote}</Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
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
  screen: { flex: 1, backgroundColor: colors.paper },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: space.xxl,
    paddingHorizontal: layout.screenPadding,
  },
  promise: { gap: space.s },
  footer: {
    paddingTop: space.xxl,
    paddingBottom: space.xl,
    paddingHorizontal: layout.screenPadding,
  },
});
