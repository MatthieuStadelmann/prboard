import { useNavigation } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { LiftPicker } from '@/components/LiftPicker';
import { LIFTS } from '@/domain/lifts';
import { usePickedLifts } from '@/hooks/usePickedLifts';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { OnboardingHeader } from '../OnboardingHeader';

const copy = strings.onboarding.pickLifts;

// Design gaps (canvas MinOnboardLifts): six lifts in one group instead of 13 in three,
// and no "+ Custom lift" button (not in v0).
export const PickLiftsScreen = () => {
  const navigation = useNavigation();
  // All six start ticked; the user unticks what their box doesn't do (section 6).
  const { pickedKeys, toggle } = usePickedLifts(LIFTS.map((lift) => lift.key));
  const count = pickedKeys.length;

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={1} label={copy.step} />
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
          label={count > 0 ? copy.cta(count) : copy.ctaNone}
          disabled={count === 0}
          testID="pick-lifts-continue"
          onPress={() => navigation.navigate('OneRepMaxes', { visibleKeys: pickedKeys })}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  intro: { gap: 8, paddingTop: 16, paddingBottom: 16, paddingHorizontal: layout.screenPadding },
  chips: { flex: 1, paddingHorizontal: layout.screenPadding },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
