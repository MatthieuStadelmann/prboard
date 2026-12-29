import { StyleSheet, Text, View } from 'react-native';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { AppSettingsLink } from './AppSettingsLink';

const copy = strings.appSettings;

export const AppSettingsScreen = () => (
  <View style={styles.sheet}>
    <Text style={styles.title} accessibilityRole="header">
      {copy.title}
    </Text>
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

const styles = StyleSheet.create({
  sheet: {
    gap: space.m,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    backgroundColor: colors.paper,
  },
  title: { ...textStyles.headerTitle, paddingHorizontal: layout.screenPadding },
});
