import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { LiftKey, LIFTS } from '@/domain/lifts';
import { strings } from '@/strings';
import { colors, layout, textStyles } from '@/theme';
import { OnboardingHeader } from '../OnboardingHeader';
import { LiftChip } from './LiftChip';

const copy = strings.onboarding.pickLifts;

/** All six start ticked; the user unticks what their box doesn't do (section 6). */
const usePickedLifts = () => {
  const [pickedKeys, setPickedKeys] = useState<LiftKey[]>(LIFTS.map((lift) => lift.key));
  const toggle = (key: LiftKey) =>
    setPickedKeys((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));
  // Kept in the LIFTS order whatever order they were ticked in.
  const orderedKeys = LIFTS.map((lift) => lift.key).filter((key) => pickedKeys.includes(key));
  return { pickedKeys: orderedKeys, toggle };
};

// Design gaps (canvas MinOnboardLifts): six lifts in one group instead of 13 in three,
// and no "+ Custom lift" button (not in v0).
export const PickLiftsScreen = () => {
  const navigation = useNavigation();
  const { pickedKeys, toggle } = usePickedLifts();
  const count = pickedKeys.length;

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={1} label={copy.step} />
      <View style={styles.intro}>
        <Text style={textStyles.title}>{copy.title}</Text>
        <Text style={textStyles.body}>{copy.subtitle}</Text>
      </View>
      <View style={styles.chips}>
        {LIFTS.map(({ key }) => (
          <LiftChip
            key={key}
            name={strings.lifts.names[key]}
            isPicked={pickedKeys.includes(key)}
            onToggle={() => toggle(key)}
            testID={`lift-chip-${key}`}
          />
        ))}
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
  screen: { flex: 1, backgroundColor: colors.paper },
  intro: { gap: 8, paddingTop: 16, paddingBottom: 16, paddingHorizontal: layout.screenPadding },
  chips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: 6,
    paddingHorizontal: layout.screenPadding,
  },
  footer: { paddingTop: 12, paddingBottom: 20, paddingHorizontal: layout.screenPadding },
});
