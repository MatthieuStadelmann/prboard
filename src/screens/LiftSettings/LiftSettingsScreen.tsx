import type { StaticScreenProps } from '@react-navigation/native';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { ReadFailure } from '@/components/ReadFailure';
import { SettingRow } from '@/components/SettingRow';
import { YesNoSetting } from '@/components/YesNoSetting';
import { strings } from '@/strings';
import { borderWidths, colors, layout, space, textStyles } from '@/theme';
import { BarToggle } from './BarToggle';
import { BodyweightSetting } from './BodyweightSetting';
import { useLiftSettings } from './hooks/useLiftSettings';

const copy = strings.liftSettings;

/**
 * Canvas "PR Board — Lift detail tabs", artboard T3: the lift's bar weight (the
 * bodyweight on pull-ups) and whether it
 * shows on the Lifts list, from the "…" on Lift detail (section 7). Both are a pill and
 * keep the sheet open: the % table changes behind it, and a hidden lift is gone from the
 * list on the way back.
 */
export const LiftSettingsScreen = ({
  route,
}: StaticScreenProps<{
  liftId: string;
  /** The Lift detail that opened the sheet: it shows the bar picked here at once. */
  liftDetailKey: string;
}>) => {
  const { liftId, liftDetailKey } = route.params;
  const { lift, barKg, pickBar, pickShown, changeBodyweight, hasFailed, retry } = useLiftSettings(
    liftId,
    liftDetailKey,
  );
  if (hasFailed) return <ReadFailure onRetry={retry} />;
  if (!lift) return null;
  const canHide = !lift.isLastInGroup;
  const isPullUp = lift.equipment === 'bodyweight';

  return (
    <Pressable
      style={styles.sheet}
      onPress={Keyboard.dismiss}
      accessible={false}
      testID="lift-settings-sheet"
    >
      <Text style={textStyles.headerTitle} accessibilityRole="header">
        {strings.lifts.names[lift.key]}
      </Text>

      {barKg !== null && (
        <SettingRow label={copy.barWeight}>
          <BarToggle barKg={barKg} onPick={pickBar} />
        </SettingRow>
      )}

      {isPullUp && <BodyweightSetting savedKg={lift.bodyweightKg} onSave={changeBodyweight} />}

      {(barKg !== null || isPullUp) && canHide && <View style={styles.rule} />}

      {canHide && (
        <YesNoSetting
          label={copy.showLift}
          isOn={!lift.isHidden}
          onPick={pickShown}
          noteWhenOff={copy.hiddenNote}
          testID="show-lift"
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  sheet: {
    gap: space.xl,
    paddingTop: space.xxl,
    paddingBottom: space.xxxl,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: colors.paper,
  },
  rule: { height: borderWidths.hairline, backgroundColor: colors.card },
});
