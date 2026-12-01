import { useNavigation } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { colors, fonts, layout, textStyles } from '@/theme';
import { useLiftOverviews } from './hooks/useLiftOverviews';
import { LiftOverviewRow } from './LiftOverviewRow';

const copy = strings.lifts.list;

// No artboard survived for the Lifts list: built in the language of Lift detail
// (outlined card, hairline rows, mono labels).
export const LiftsScreen = () => {
  const navigation = useNavigation();
  const { overviews } = useLiftOverviews();
  if (!overviews) return <SafeAreaView style={styles.screen} />;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={textStyles.title}>{copy.title}</Text>
        <Pressable
          accessibilityRole="button"
          testID="edit-lifts"
          onPress={() =>
            navigation.navigate('EditLifts', {
              visibleKeys: overviews.map((lift) => lift.key),
            })
          }
          style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
        >
          <Text style={styles.editLabel}>{copy.edit}</Text>
        </Pressable>
      </View>
      {/* Six lifts fit most phones, but not a small one with a large text size. */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {overviews.map((lift, index) => (
            <LiftOverviewRow key={lift.id} lift={lift} isLast={index === overviews.length - 1} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: layout.screenPadding,
  },
  editButton: {
    height: layout.tapTarget,
    paddingHorizontal: 18,
    borderRadius: layout.tapTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  editLabel: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  content: { paddingHorizontal: layout.screenPadding, paddingBottom: 20 },
  card: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 24,
    paddingVertical: 2,
    paddingHorizontal: 18,
  },
});
