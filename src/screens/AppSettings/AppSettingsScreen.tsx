import { StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { strings } from '@/strings';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';
import { HAS_DARK_THEME } from '@/utils/applyTheme';
import { AppSettingsLink } from './AppSettingsLink';
import { useTheme } from './hooks/useTheme';
import { ThemeToggle } from './ThemeToggle';

const copy = strings.appSettings;

export const AppSettingsScreen = () => {
  const { theme, pickTheme, hasFailed, retry } = useTheme();
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!theme) return null;
  return (
    <View style={styles.sheet}>
      <Text style={styles.title} accessibilityRole="header">
        {copy.title}
      </Text>
      {HAS_DARK_THEME && (
        <>
          <View style={styles.theme}>
            <Text style={styles.themeLabel}>{copy.theme}</Text>
            <ThemeToggle theme={theme} onPick={pickTheme} />
          </View>
          <View style={styles.rule} />
        </>
      )}
      <View>
        <AppSettingsLink
          label={copy.sendFeedback}
          destination={copy.feedbackEmail}
          url={`mailto:${copy.feedbackEmail}`}
          testID="send-feedback"
        />
        <AppSettingsLink
          label={copy.privacyPolicy}
          destination={copy.privacyPolicyPage}
          url={`https://${copy.privacyPolicyPage}`}
          testID="privacy-policy"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.m,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    backgroundColor: colors.sheet,
  },
  title: { ...textStyles.headerTitle, paddingHorizontal: layout.screenPadding },
  theme: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
    paddingHorizontal: layout.screenPadding,
  },
  themeLabel: { ...textStyles.strong, flexShrink: 1 },
  rule: {
    height: borderWidths.hairline,
    marginHorizontal: layout.screenPadding,
    backgroundColor: colors.rule,
  },
});
