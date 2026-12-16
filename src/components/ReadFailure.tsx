import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { BackButton } from './BackButton';
import { OutlineButton } from './OutlineButton';

const copy = strings.common.readFailure;

/**
 * What a screen shows when reading its data failed, instead of staying blank: try
 * again, or go back (when there is a screen to go back to).
 */
export const ReadFailure = ({ onRetry }: { onRetry: () => void }) => {
  const navigation = useNavigation();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        {navigation.canGoBack() && <BackButton onPress={() => navigation.goBack()} />}
      </View>
      <View style={styles.body} testID="read-failure">
        <Text style={textStyles.strong}>{copy.title}</Text>
        <Text style={styles.message}>{copy.body}</Text>
        <View style={styles.action}>
          <OutlineButton label={copy.retry} testID="retry-read" onPress={onRetry} />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerMinHeight,
  },
  body: { gap: space.s, paddingTop: space.m, paddingHorizontal: layout.screenPadding },
  // An error, so never grey.
  message: { ...textStyles.body, color: colors.error },
  action: { paddingTop: space.s, alignItems: 'flex-start' },
});
