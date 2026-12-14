import type { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { LiftKey } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, space, textStyles } from '@/theme';
import { usePickedLifts } from './hooks/usePickedLifts';
import { useSaveVisibleLifts } from './hooks/useSaveVisibleLifts';
import { LiftPicker } from './LiftPicker';

const copy = strings.lifts.edit;

/** The six lifts as ticks, starting from the ones on the list. */
export const EditLiftsScreen = ({ route }: StaticScreenProps<{ visibleKeys: LiftKey[] }>) => {
  const { pickedKeys, toggle } = usePickedLifts(route.params.visibleKeys);
  const { save, isSaving } = useSaveVisibleLifts();
  const hasPicked = pickedKeys.length > 0;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <BackButton />
      </View>
      <View style={styles.intro}>
        <Text style={textStyles.title} dynamicTypeRamp="largeTitle" accessibilityRole="header">
          {copy.title}
        </Text>
        <Text style={textStyles.body}>{copy.subtitle}</Text>
      </View>
      <View style={styles.chips}>
        <LiftPicker pickedKeys={pickedKeys} onToggle={toggle} />
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          label={hasPicked ? copy.cta : copy.ctaNone}
          disabled={!hasPicked || isSaving}
          testID="edit-lifts-save"
          onPress={() => save(pickedKeys)}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  header: {
    paddingTop: space.l,
    paddingHorizontal: layout.screenPadding,
    minHeight: layout.headerMinHeight,
  },
  intro: {
    gap: space.s,
    paddingTop: space.l,
    paddingBottom: space.l,
    paddingHorizontal: layout.screenPadding,
  },
  chips: { flex: 1, paddingHorizontal: layout.screenPadding },
  footer: { paddingTop: space.m, paddingBottom: space.xl, paddingHorizontal: layout.screenPadding },
});
