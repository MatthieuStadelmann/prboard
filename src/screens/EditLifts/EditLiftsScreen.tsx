import type { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { LiftPicker } from '@/components/LiftPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { LiftKey } from '@/domain/lifts';
import { usePickedLifts } from '@/hooks/usePickedLifts';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { useSaveVisibleLifts } from './hooks/useSaveVisibleLifts';

const copy = strings.lifts.edit;

/** The same six ticks as onboarding, starting from the lifts on the list. */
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
        <Text style={textStyles.title} dynamicTypeRamp="largeTitle">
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
  header: { paddingTop: 16, paddingHorizontal: layout.screenPadding, minHeight: 68 },
  intro: { gap: 8, paddingTop: 16, paddingBottom: 16, paddingHorizontal: layout.screenPadding },
  chips: { flex: 1, paddingHorizontal: layout.screenPadding },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
