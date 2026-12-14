import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import { strings } from '@/strings';
import { layout, space, textStyles } from '@/theme';

const PRIVACY_POLICY_URL = 'https://prboard.app/privacy';

/**
 * Under the Lifts list: the privacy policy, which App Review wants reachable inside
 * the app (guideline 5.1.1). Opens in Safari.
 */
export const PrivacyFooter = () => (
  <Pressable
    accessibilityRole="link"
    testID="privacy-policy"
    hitSlop={layout.linkHitSlop}
    onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
    style={styles.link}
  >
    <Text style={textStyles.link}>{strings.lifts.list.privacyPolicy}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  link: { alignSelf: 'center', marginTop: space.xxl },
});
