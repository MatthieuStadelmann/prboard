import { useNavigation } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Card } from '@/components/Card';
import { ReadFailure } from '@/components/ReadFailure';
import { LIFT_GROUPS } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { HiddenLiftChoice } from './HiddenLiftChoice';
import { useHiddenLifts } from './hooks/useHiddenLifts';

const MAX_LIST_SCREEN_SHARE = 0.7;

/**
 * Canvas "PR Board — Edit lifts at scale", artboard B2: the lifts not on your list, under
 * the Lifts list's two groups (section 7). Adding keeps the sheet open, so bringing back
 * three lifts is three taps; adding the last one closes it, since the list's "+ Add lift"
 * row goes with it.
 */
export const AddLiftScreen = () => {
  const navigation = useNavigation();
  const { hiddenLifts, add, hasFailed, retry } = useHiddenLifts();
  const { height } = useWindowDimensions();
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!hiddenLifts) return null;

  const addLift = async (liftId: string) => {
    const left = await add(liftId);
    if (left?.length === 0) navigation.goBack();
  };

  const groups = LIFT_GROUPS.map((group) => ({
    group,
    lifts: hiddenLifts.filter((lift) => lift.group === group),
  })).filter(({ lifts }) => lifts.length > 0);

  return (
    // react-native-screens 4.31 stretches a ScrollView it finds directly in a form sheet over
    // the whole sheet. Fabric flattens this view unless it's kept with `collapsable`.
    <View style={styles.sheet} collapsable={false} testID="add-lift-sheet">
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {strings.lifts.add.title}
      </Text>
      {/* The native sheet sizes itself to its content, so a long list needs its own limit
          to scroll in. */}
      <ScrollView style={{ maxHeight: height * MAX_LIST_SCREEN_SHARE }}>
        <View style={styles.groups}>
          {groups.map(({ group, lifts }) => (
            <View key={group} style={styles.group}>
              <Text style={textStyles.strongSmall} accessibilityRole="header">
                {strings.lifts.groups[group]}
              </Text>
              <Card style={styles.lifts}>
                {lifts.map((lift, index) => (
                  <HiddenLiftChoice
                    key={lift.id}
                    lift={lift}
                    isLast={index === lifts.length - 1}
                    onAdd={() => addLift(lift.id)}
                  />
                ))}
              </Card>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  groups: { gap: space.l },
  group: { gap: space.s },
  sheet: {
    gap: space.l,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.sheet,
  },
  lifts: { backgroundColor: colors.control },
});
