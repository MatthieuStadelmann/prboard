import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { strings } from '@/strings';
import { colors, fonts, layout, MAX_DISPLAY_FONT_SCALE, textStyles } from '@/theme';

const copy = strings.onboarding.welcome;

// No artboard survived for Welcome: built in the language of the other onboarding
// screens. The wordmark SVG isn't in the repo yet, so the name is set in General Sans.
export const WelcomeScreen = () => {
  const navigation = useNavigation();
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
        <Text style={styles.body}>{copy.body}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={[textStyles.footnote, styles.footnote]}>{copy.footnote}</Text>
        <PrimaryButton
          label={copy.cta}
          testID="welcome-start"
          onPress={() => navigation.navigate('PickLifts')}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: layout.screenPadding,
  },
  name: { fontFamily: fonts.semibold, fontSize: 56, letterSpacing: -2.5, color: colors.ink },
  body: { ...textStyles.body, fontSize: 18, lineHeight: 25 },
  footer: { gap: 14, paddingHorizontal: layout.screenPadding, paddingBottom: 20 },
  footnote: { textAlign: 'center' },
});
