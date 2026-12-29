import { StyleSheet, Text, View } from 'react-native';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { AboutLink } from './AboutLink';

const copy = strings.about;

export const AboutScreen = () => (
  <View style={styles.sheet}>
    <Text style={styles.title} accessibilityRole="header">
      {copy.title}
    </Text>
    <View>
      <AboutLink
        label={copy.sendFeedback}
        destination={copy.feedbackEmail}
        url={`mailto:${copy.feedbackEmail}`}
        testID="send-feedback"
      />
      <AboutLink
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
