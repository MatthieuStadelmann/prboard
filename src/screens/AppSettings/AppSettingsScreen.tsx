import { StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { YesNoSetting } from '@/components/YesNoSetting';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { AppSettingsLink } from './AppSettingsLink';
import { useOlympicLiftsSetting } from './hooks/useOlympicLiftsSetting';

const copy = strings.appSettings;

export const AppSettingsScreen = () => {
  const { showsOlympicLifts, pickShowsOlympicLifts, hasFailed, retry } = useOlympicLiftsSetting();
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (showsOlympicLifts === null) return null;
  return (
    <View style={styles.sheet}>
      <Text style={styles.title} accessibilityRole="header">
        {copy.title}
      </Text>
      <View style={styles.setting}>
        <YesNoSetting
          label={copy.olympicLifts}
          isOn={showsOlympicLifts}
          onPick={pickShowsOlympicLifts}
          noteWhenOff={copy.olympicLiftsHiddenNote}
          testID="olympic-lifts"
        />
      </View>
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
    backgroundColor: colors.paper,
  },
  setting: { paddingHorizontal: layout.screenPadding },
  title: { ...textStyles.headerTitle, paddingHorizontal: layout.screenPadding },
});
