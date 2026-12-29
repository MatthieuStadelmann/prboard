import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { ReadFailure } from '@/components/ReadFailure';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { HiddenLiftChoice } from './HiddenLiftChoice';
import { useHiddenLifts } from './hooks/useHiddenLifts';

/**
 * Canvas "PR Board — Edit lifts at scale", artboard B2: the lifts not on your list. With
 * the six lifts there are no groups, search or "Create a lift" yet (section 7). Adding
 * keeps the sheet open, so bringing back three lifts is three taps; adding the last one
 * closes it, since the list's "+ Add lift" row goes with it.
 */
export const AddLiftScreen = () => {
  const navigation = useNavigation();
  const { hiddenLifts, add, hasFailed, retry } = useHiddenLifts();
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!hiddenLifts) return null;

  const addLift = async (liftId: string) => {
    const left = await add(liftId);
    if (left?.length === 0) navigation.goBack();
  };

  return (
    // A plain view, like the other sheets: the native sheet sizes itself to it, and five
    // lifts at most fit.
    <View style={styles.sheet} testID="add-lift-sheet">
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {strings.lifts.add.title}
      </Text>
      <Card style={styles.lifts}>
        {hiddenLifts.map((lift, index) => (
          <HiddenLiftChoice
            key={lift.id}
            lift={lift}
            isLast={index === hiddenLifts.length - 1}
            onAdd={() => addLift(lift.id)}
          />
        ))}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.l,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.sheet,
  },
  lifts: { backgroundColor: colors.control },
});
