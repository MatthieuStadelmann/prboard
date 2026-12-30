import { StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { SettingRow } from '@/components/SettingRow';
import { YesNoSetting } from '@/components/YesNoSetting';
import { strings } from '@/strings';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';
import { HAS_DARK_THEME } from '@/utils/applyTheme';
import { AppSettingsLink } from './AppSettingsLink';
import { useOlympicLiftsSetting } from './hooks/useOlympicLiftsSetting';
import { useThemeSetting } from './hooks/useThemeSetting';
import { ThemeToggle } from './ThemeToggle';

const copy = strings.appSettings;

export const AppSettingsScreen = () => {
  const { theme, pickTheme, hasFailed: hasThemeFailed, retry: retryTheme } = useThemeSetting();
  const {
    showsOlympicLifts,
    pickShowsOlympicLifts,
    hasFailed: hasOlympicLiftsFailed,
    retry: retryOlympicLifts,
  } = useOlympicLiftsSetting();
  if (hasThemeFailed) return <ReadFailure onRetry={retryTheme} />;
  if (hasOlympicLiftsFailed) return <ReadFailure onRetry={retryOlympicLifts} />;
  if (!theme || showsOlympicLifts === null) return null;
  return (
    <View style={styles.sheet}>
      <Text style={styles.title} accessibilityRole="header">
        {copy.title}
      </Text>
      {HAS_DARK_THEME && (
        <View style={styles.setting}>
          <SettingRow label={copy.theme}>
            <ThemeToggle theme={theme} onPick={pickTheme} />
          </SettingRow>
        </View>
      )}
      <View style={styles.setting}>
        <YesNoSetting
          label={copy.olympicLifts}
          isOn={showsOlympicLifts}
          onPick={pickShowsOlympicLifts}
          noteWhenOff={copy.olympicLiftsHiddenNote}
          testID="olympic-lifts"
        />
      </View>
      <View style={styles.rule} />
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
  setting: { paddingHorizontal: layout.screenPadding },
  title: { ...textStyles.headerTitle, paddingHorizontal: layout.screenPadding },
  rule: {
    height: borderWidths.hairline,
    marginHorizontal: layout.screenPadding,
    backgroundColor: colors.rule,
  },
});
