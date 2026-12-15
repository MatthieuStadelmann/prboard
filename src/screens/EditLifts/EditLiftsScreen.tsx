import type { StaticScreenProps } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import type { LiftKey } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { useVisibleLifts } from './hooks/useVisibleLifts';
import { LiftPicker } from './LiftPicker';

const copy = strings.lifts.edit;

/** The six lifts as ticks, starting from the ones on the list; each tap is saved. */
export const EditLiftsScreen = ({ route }: StaticScreenProps<{ visibleKeys: LiftKey[] }>) => {
  const { visibleKeys, toggle } = useVisibleLifts(route.params.visibleKeys);
  const isLastOne = visibleKeys.length === 1;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <BackButton />
      </View>
      {/* Six chips fit most phones, but not a small one with a large text size. */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text style={textStyles.title} dynamicTypeRamp="largeTitle" accessibilityRole="header">
            {copy.title}
          </Text>
          <Text style={textStyles.body}>{copy.subtitle}</Text>
        </View>
        <View style={styles.chips}>
          <LiftPicker pickedKeys={visibleKeys} onToggle={toggle} />
          {/* Why the last tick doesn't come off. */}
          {isLastOne && (
            <Text style={textStyles.footnote} testID="edit-lifts-last-one">
              {copy.lastOne}
            </Text>
          )}
        </View>
      </ScrollView>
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
  content: { paddingBottom: space.xl },
  intro: {
    gap: space.s,
    paddingTop: space.l,
    paddingBottom: space.l,
    paddingHorizontal: layout.screenPadding,
  },
  chips: { gap: space.m, paddingHorizontal: layout.screenPadding },
});
