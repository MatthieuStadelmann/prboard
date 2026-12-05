import { useNavigation } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OutlineButton } from '@/components/OutlineButton';
import { ReadFailure } from '@/components/ReadFailure';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import { DevRestartOnboardingLink } from './DevRestartOnboardingLink';
import { useLiftOverviews } from './hooks/useLiftOverviews';
import { LiftSummary } from './LiftSummary';

const copy = strings.lifts.list;

// No artboard survived for the Lifts list: built in the language of Lift detail
// (outlined card, hairline rows, mono labels).
export const LiftsScreen = () => {
  const navigation = useNavigation();
  const { overviews, hasFailed, retry } = useLiftOverviews();
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!overviews) return <SafeAreaView style={styles.screen} />;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>{copy.title}</Text>
        <OutlineButton
          label={copy.edit}
          testID="edit-lifts"
          onPress={() =>
            navigation.navigate('EditLifts', { visibleKeys: overviews.map((lift) => lift.key) })
          }
        />
      </View>
      {/* Six lifts fit most phones, but not a small one with a large text size. */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {overviews.map((lift, index) => (
            <LiftSummary
              key={lift.id}
              lift={lift}
              isLast={index === overviews.length - 1}
              onPress={() => navigation.navigate('LiftDetail', { liftId: lift.id })}
            />
          ))}
        </View>
        {__DEV__ && <DevRestartOnboardingLink />}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  // The app's name heads the home screen: bold, closer to the wordmark's weight.
  title: { ...textStyles.headerTitle, fontFamily: fonts.bold },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: layout.screenPadding,
  },
  content: { paddingHorizontal: layout.screenPadding, paddingBottom: 20 },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.board,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 18,
  },
});
